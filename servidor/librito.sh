#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────
#  librito — maneja M.YNTHN, el servidor del librito, en Termux (o cualquier Linux).
#
#    librito                lo deja listo y prendido (la primera vez, te guía)
#    librito instalar       el asistente: paquetes, tu administrador, GitHub y prender
#    librito iniciar        lo prende en segundo plano (con el túnel)
#    librito detener        lo apaga
#    librito reiniciar      detener + iniciar
#    librito estado         ¿está prendido?, dirección, GitHub, cuentas
#    librito direccion      la dirección https del túnel (para el editor)
#    librito panel          abre el panel en el navegador de este teléfono
#    librito registro       lo que va pasando (Ctrl+C para salir)
#    librito admin [usuario]  crea o reinicia un administrador
#    librito borrar-cuentas   borra todas las cuentas de prueba (menos administradores)
#    librito github         guarda el token de GitHub (cifrado) desde aquí
#    librito primer-plano   lo corre aquí mismo (para ver errores)
#    librito arranque       que se prenda solo al encender el teléfono (Termux:Boot)
#    librito respaldar      copia de los datos (sin la llave ni el token)
#    librito actualizar     baja la versión nueva (tus datos no se tocan)
#    librito dueño          pone (o cambia) la contraseña de la cuenta del dueño: YonathanPG
#    librito traer          trae el servidor de siempre (con todo) a ESTE teléfono
#    librito espejo         este teléfono copia el servidor y toma su lugar si se apaga (varios teléfonos)
#    librito recuperar      vuelve a ser el servidor aquí (si se había pasado a otro)
#    librito aparato        batería, temperatura, RAM y espacio del teléfono
#    librito mudar          pasa TODO a Cloudflare y apaga Termux para siempre (Fase 84)
#
#    (Más bonito, con menú: «start my».)
# ─────────────────────────────────────────────────────────────────────────
set -euo pipefail

APP="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
export LIBRITO_DATOS="${LIBRITO_DATOS:-$HOME/librito-datos}"
DATOS="$LIBRITO_DATOS"
PID="$DATOS/servidor.pid"
LOG="$DATOS/servidor.log"
ESTADO="$DATOS/estado.json"
PY="$(command -v python3 || command -v python || true)"
ES_TERMUX=0; [ -n "${PREFIX:-}" ] && [ -d "${PREFIX}/bin" ] && command -v pkg >/dev/null 2>&1 && ES_TERMUX=1

rosa=$'\e[38;5;205m'; verde=$'\e[32m'; gris=$'\e[90m'; neg=$'\e[1m'; ama=$'\e[33m'; fin=$'\e[0m'
dice() { printf '%s♥%s %s\n' "$rosa" "$fin" "$*"; }
bien() { printf '%s✓%s %s\n' "$verde" "$fin" "$*"; }
ojo()  { printf '%s!%s %s\n' "$ama" "$fin" "$*"; }
nota() { printf '%s%s%s\n' "$gris" "$*" "$fin"; }
paso() { printf '\n%s%s%s %s\n' "$neg$rosa" "$1" "$fin" "${neg}$2${fin}"; }

# ¿Hay a quién preguntarle? (con «curl … | bash» la entrada es el guion, no el teclado)
hay_teclado() {
  [ -t 0 ] && return 0
  if (: </dev/tty) 2>/dev/null; then exec </dev/tty; fi
  [ -t 0 ]
}

# ¿Prendido DE VERDAD? Android recicla los números de proceso: no basta con que el número exista,
# tiene que ser este servidor. Si el número se perdió pero el servidor sigue vivo, se adopta.
es_servidor() { [ -r "/proc/$1/cmdline" ] && tr '\0' ' ' <"/proc/$1/cmdline" 2>/dev/null | grep -q "servidor.py iniciar"; }
huerfano() { command -v pgrep >/dev/null 2>&1 && pgrep -f "$APP/servidor.py iniciar" 2>/dev/null | head -n 1 || true; }
prendido() {
  local p=""
  [ -f "$PID" ] && p="$(cat "$PID" 2>/dev/null || true)"
  if [ -n "$p" ] && kill -0 "$p" 2>/dev/null && { [ ! -d /proc/$p ] || es_servidor "$p"; }; then return 0; fi
  p="$(huerfano)"
  if [ -n "$p" ]; then mkdir -p "$DATOS"; echo "$p" >"$PID"; return 0; fi
  rm -f "$PID"
  return 1
}
# La dirección la escribe el servidor prendido en estado.json (nunca una vieja del registro).
direccion() { prendido && [ -f "$ESTADO" ] && sed -n 's/^ *"url": *"\(https:[^"]*\)".*/\1/p' "$ESTADO" | head -n 1 || true; }
necesita_python() { [ -n "$PY" ] || { echo "Falta Python. En Termux: pkg install python"; exit 1; }; }
info() { "$PY" "$APP/servidor.py" estado --json 2>/dev/null || echo '{}'; }
campo() { printf '%s' "$1" | sed -n "s/.*\"$2\": *\"\{0,1\}\([^\",}]*\)\"\{0,1\}.*/\1/p"; }

paquetes() {
  if [ "$ES_TERMUX" = 1 ]; then
    local falta=""
    command -v python3 >/dev/null 2>&1 || falta="$falta python"
    command -v cloudflared >/dev/null 2>&1 || falta="$falta cloudflared"
    command -v git >/dev/null 2>&1 || falta="$falta git"   # para subir videos grandes a GitHub
    [ -f "$PREFIX/etc/resolv.conf" ] || falta="$falta resolv-conf"   # cloudflared necesita saber qué DNS usar
    if [ -n "$falta" ]; then
      dice "Instalando:$falta (la primera vez tarda unos minutos; no cierres Termux)…"
      pkg update -y >/dev/null 2>&1 || true
      # «yes» contesta solo si apt pregunta algo a medio camino.
      yes | pkg install -y $falta >/dev/null 2>&1 || true
      command -v python3 >/dev/null 2>&1 || yes | pkg install -y python || true
      command -v cloudflared >/dev/null 2>&1 || yes | pkg install -y cloudflared || true
      command -v git >/dev/null 2>&1 || yes | pkg install -y git || true
    fi
    PY="$(command -v python3 || command -v python || true)"
    command -v cloudflared >/dev/null 2>&1 && bien "python y cloudflared listos." || ojo "No se pudo instalar cloudflared: sin él el servidor sólo se ve en tu wifi (pkg install cloudflared)."
    command -v git >/dev/null 2>&1 || ojo "No se pudo instalar git: los videos grandes no podrán subirse a GitHub (pkg install git)."
  fi
  necesita_python
  mkdir -p "$DATOS"; chmod 700 "$DATOS"
  if [ "$ES_TERMUX" = 1 ] && [ -d "$PREFIX/bin" ]; then
    ln -sf "$APP/librito.sh" "$PREFIX/bin/librito"
    [ -f "$APP/start.sh" ] && chmod +x "$APP/start.sh" && ln -sf "$APP/start.sh" "$PREFIX/bin/start"
  fi
}

asistente() {
  printf '\n%s  ♥  M.YNTHN · el servidor del librito  ♥%s\n' "$neg$rosa" "$fin"
  nota "   Lo dejamos listo en 3 pasitos. Tus datos quedan en $DATOS"

  paso "1/3" "Lo necesario"
  paquetes

  paso "2/3" "Tu administrador (con él entras al panel)"
  local i; i="$(info)"
  if printf '%s' "$i" | grep -q '"admins": \[\]'; then
    if hay_teclado; then
      "$PY" "$APP/servidor.py" admin || ojo "Sin administrador por ahora: luego escribe «librito admin»."
    else
      ojo "No hay teclado aquí: crea el administrador con «librito admin»."
    fi
  else
    bien "Ya tienes administrador: $(printf '%s' "$i" | sed -n 's/.*"admins": \[\([^]]*\)\].*/\1/p' | tr -d '"')"
  fi

  paso "3/3" "GitHub (para que lo publicado salga en tu página)"
  i="$(info)"
  if printf '%s' "$i" | grep -q '"github": true'; then
    bien "GitHub ya está conectado."
  elif hay_teclado; then
    local r=""
    read -r -p "   ¿Lo conectas ahora? Necesitas tu token (github_pat_…). [S/n] " r || true
    case "${r:-s}" in
      [nN]*) nota "   Va. Luego: «librito github» o en el panel → GitHub." ;;
      *) "$PY" "$APP/servidor.py" github || ojo "No quedó: inténtalo luego con «librito github»." ;;
    esac
  else
    nota "   Luego: «librito github» o en el panel → GitHub."
  fi

  echo
  if prendido; then reiniciar; else iniciar; fi
  if [ "$ES_TERMUX" = 1 ]; then
    bien "Listo. Para manejarlo con menú (bonito): start my"
    command -v termux-open-url >/dev/null 2>&1 && termux-open-url "http://127.0.0.1:$(puerto)/" >/dev/null 2>&1 || true
  fi
  nota "   Para que se prenda solo al encender el teléfono: librito arranque"
}

puerto() { local p; p="$(campo "$(info)" puerto)"; echo "${p:-8787}"; }

iniciar() {
  necesita_python
  mkdir -p "$DATOS"
  if prendido; then dice "Ya estaba prendido (PID $(cat "$PID"))."; estado; return; fi
  # Lo que quedó de una vez que Android lo cerró a la fuerza.
  rm -f "$ESTADO"
  pkill -f "cloudflared tunnel --no-autoupdate" 2>/dev/null || true
  command -v termux-wake-lock >/dev/null 2>&1 && termux-wake-lock || true
  local antes=0; [ -f "$LOG" ] && antes="$(wc -l <"$LOG")"
  # El servidor ya escribe su propio registro; aquí sólo se juntan los errores graves (stderr).
  # setsid: queda en su propia sesión, así cerrar ESTA terminal (o abrir otra) no lo apaga.
  if command -v setsid >/dev/null 2>&1; then
    setsid nohup "$PY" "$APP/servidor.py" iniciar "$@" >/dev/null 2>>"$LOG" </dev/null &
  else
    nohup "$PY" "$APP/servidor.py" iniciar "$@" >/dev/null 2>>"$LOG" </dev/null &
  fi
  echo $! >"$PID"
  dice "Prendiendo…"
  local espera=8
  command -v cloudflared >/dev/null 2>&1 && espera=40
  for _ in $(seq 1 "$espera"); do
    sleep 1
    prendido || break
    [ -n "$(direccion)" ] && break
    [ "$espera" = 8 ] && [ -f "$ESTADO" ] && break
  done
  if ! prendido; then
    echo
    if tail -n +"$((antes + 1))" "$LOG" | grep -q "ya no es el servidor"; then
      ojo "Este teléfono ya no es el servidor (se pasó a otro)."
      nota "   Para volver a serlo aquí: start my → «Volver a ser el servidor aquí» (o: librito recuperar)."
      rm -f "$PID"
      return 1
    fi
    ojo "No arrancó. Esto dijo:"
    tail -n +"$((antes + 1))" "$LOG" | tail -n 12
    rm -f "$PID"
    exit 1
  fi
  [ -z "$(direccion)" ] && command -v cloudflared >/dev/null 2>&1 && nota "   El túnel todavía se está abriendo; «librito direccion» en un ratito."
  estado
}

detener() {
  if prendido; then
    kill "$(cat "$PID")" 2>/dev/null || true
    for _ in $(seq 1 12); do prendido || break; sleep 0.5; done
    prendido && kill -9 "$(cat "$PID")" 2>/dev/null || true
    bien "Apagado."
  else
    dice "No estaba prendido."
  fi
  rm -f "$PID" "$ESTADO"
  pkill -f "cloudflared tunnel --no-autoupdate" 2>/dev/null || true
  command -v termux-wake-unlock >/dev/null 2>&1 && termux-wake-unlock || true
}

reiniciar() { detener; iniciar; }

estado() {
  echo
  if prendido; then bien "Prendido (PID $(cat "$PID"))"; else dice "Apagado — escribe: librito iniciar"; fi
  [ -n "$PY" ] && "$PY" "$APP/servidor.py" estado || true
  local d; d="$(direccion)"
  echo
  if prendido && [ -n "$d" ]; then
    echo "   ${neg}Dirección para el editor:${fin} $d"
    nota "   (el editor la encuentra solo; no hace falta copiarla)"
  fi
  echo "   ${neg}Panel en este teléfono:${fin} http://127.0.0.1:$(puerto)  ${gris}(librito panel)${fin}"
  return 0
}

arranque() {
  [ "$ES_TERMUX" = 1 ] || { echo "Esto es para Termux con la app Termux:Boot."; exit 1; }
  mkdir -p "$HOME/.termux/boot"
  cat >"$HOME/.termux/boot/librito" <<EOF
#!/data/data/com.termux/files/usr/bin/sh
termux-wake-lock
LIBRITO_DATOS="$DATOS" "$APP/librito.sh" iniciar
EOF
  chmod +x "$HOME/.termux/boot/librito"
  bien "Listo. Instala la app Termux:Boot (F-Droid), ábrela una vez, y el servidor se prende solo al encender el teléfono."
}

respaldar() {
  local dest="$HOME/respaldos"
  [ -d "$HOME/storage/shared" ] && dest="$HOME/storage/shared/Librito"
  mkdir -p "$dest"
  local f; f="$dest/librito-respaldo-$(date +%Y%m%d-%H%M).tar.gz"
  tar -czf "$f" -C "$(dirname "$DATOS")" --exclude="$(basename "$DATOS")/tmp" --exclude="$(basename "$DATOS")/llave.bin" --exclude="$(basename "$DATOS")/secretos.bin" "$(basename "$DATOS")"
  bien "Respaldo: $f"
  nota "No lleva la llave ni el token de GitHub: al restaurarlo, vuelve a guardar el token (librito github)."
  [ -d "$HOME/storage/shared" ] || nota "Para guardarlo en la memoria del teléfono: termux-setup-storage (una vez)."
}

# ¿De dónde se baja la versión nueva? Se prueban en orden y se usa la primera que contesta.
# (GitHub Pages está apagado en el repositorio; por eso «actualizar» daba error 404 y, como el error
#  se perdía, parecía que todo había salido bien.)
LIBRITO_REPO="${LIBRITO_REPO:-yonathanpartida8/MarissaMiAmor}"
LIBRITO_RAMA="${LIBRITO_RAMA:-claude/interactive-love-book-redesign-5p93fv}"
fuentes() {
  if [ -n "${LIBRITO_BASE:-}" ]; then printf '%s\n' "${LIBRITO_BASE%/}"; fi
  printf '%s\n' "https://raw.githubusercontent.com/$LIBRITO_REPO/main/servidor"
  printf '%s\n' "https://raw.githubusercontent.com/$LIBRITO_REPO/$LIBRITO_RAMA/servidor"
  printf '%s\n' "https://${LIBRITO_REPO%%/*}.github.io/${LIBRITO_REPO##*/}/servidor"
}

actualizar() {
  dice "Bajando la versión nueva…"
  local tmp base="" u bajado=0
  tmp="$(mktemp)"
  for u in $(fuentes); do
    if curl -fsSL --max-time 60 "$u/instalar.sh?v=$(date +%s)" -o "$tmp" 2>/dev/null \
       && head -n 1 "$tmp" | grep -q '^#!.*sh'; then base="$u"; break; fi
  done
  if [ -z "$base" ]; then
    ojo "No se pudo bajar la versión nueva: ninguna de estas direcciones contestó."
    for u in $(fuentes); do nota "     $u/instalar.sh"; done
    nota "   Revisa el internet del teléfono. Tu servidor y tus datos quedaron como estaban."
  else
    nota "   desde $base"
    if LIBRITO_APP="$APP" LIBRITO_BASE="$base" bash "$tmp" --solo-archivos; then bajado=1
    else ojo "La versión nueva no se pudo instalar: se quedó la de antes (tus datos están intactos)."; fi
  fi
  rm -f "$tmp"
  if [ "$bajado" = 1 ]; then
    paquetes   # lo que la versión nueva necesite (git, por ejemplo) y aún no esté
    bien "Actualizado."
  fi
  # Pase lo que pase, el servidor queda prendido.
  if ! prendido; then iniciar
  elif [ "$bajado" = 1 ]; then reiniciar
  else estado; fi
}

panel() {
  local u="http://127.0.0.1:$(puerto)/"
  prendido || iniciar
  if command -v termux-open-url >/dev/null 2>&1; then termux-open-url "$u"; bien "Abriendo $u"; else echo "Abre en el navegador: $u"; fi
}

orden="${1:-}"; shift || true
case "$orden" in
  "")
    necesita_python
    if printf '%s' "$(info)" | grep -q '"admins": \[\]'; then asistente
    elif prendido; then estado
    else iniciar; fi ;;
  instalar|asistente) asistente ;;
  iniciar|prender) iniciar "$@" ;;
  detener|apagar) detener ;;
  reiniciar) reiniciar ;;
  estado) estado ;;
  direccion|dirección) d="$(direccion)"; [ -n "$d" ] && echo "$d" || echo "Todavía no hay túnel (¿está prendido? ¿instalaste cloudflared?)" ;;
  panel) panel ;;
  registro|log) touch "$LOG"; tail -n 60 -f "$LOG" ;;
  admin) necesita_python; "$PY" "$APP/servidor.py" admin "$@" ;;
  dueno|dueño) necesita_python; "$PY" "$APP/servidor.py" admin yonathanpg ;;
  traer)
    necesita_python
    prendido && detener
    "$PY" "$APP/servidor.py" traer "$@" && iniciar ;;
  espejo)
    # 1.28: este teléfono copia el servidor y, si el servidor se apaga, toma su lugar solo (y se prende aquí).
    necesita_python
    prendido && detener
    command -v termux-wake-lock >/dev/null 2>&1 && termux-wake-lock || true
    "$PY" "$APP/servidor.py" espejo "$@" && iniciar ;;
  recuperar) necesita_python; "$PY" "$APP/servidor.py" recuperar "$@" ;;
  aparato) necesita_python; "$PY" "$APP/servidor.py" aparato ;;
  github) necesita_python; "$PY" "$APP/servidor.py" github ;;
  llave-nueva) necesita_python; "$PY" "$APP/servidor.py" llave-nueva ;;
  borrar-cuentas) necesita_python; "$PY" "$APP/servidor.py" borrar-cuentas "$@" ;;
  primer-plano) necesita_python; exec "$PY" "$APP/servidor.py" iniciar "$@" ;;
  arranque) arranque ;;
  respaldar) respaldar ;;
  actualizar) actualizar ;;
  mudar|mudanza) necesita_python; "$PY" "$APP/mudar.py" "$@" ;;
  *) sed -n '3,28p' "$0" | sed 's/^# \{0,1\}//' ;;
esac
