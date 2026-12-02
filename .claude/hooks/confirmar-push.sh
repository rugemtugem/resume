#!/bin/bash
# Hook do Claude Code (PreToolUse, Bash): pede confirmação antes de um "git push" que mande o ramo main
# deste repositório. Push no main é deploy em produção (o Dokploy publica sozinho em cerca de 3 minutos).
# Qualquer outro comando, outro repositório ou outro ramo passa direto.
REPO="$(cd "$(dirname "$0")/../.." && pwd -P)"
entrada="$(cat)"
cmd="$(printf '%s' "$entrada" | /usr/bin/jq -r '.tool_input.command // ""')"
cwd="$(printf '%s' "$entrada" | /usr/bin/jq -r '.cwd // ""')"

# 1. Só interessa git push de verdade (não o de ensaio).
printf '%s' "$cmd" | grep -Eq '(^|[^[:alnum:]_./-])git([[:space:]]+[^|;&]*)?[[:space:]]push([[:space:]]|$)' || exit 0
printf '%s' "$cmd" | grep -Eq 'push[^|;&]*(--dry-run|[[:space:]]-n([[:space:]]|$))' && exit 0

# 2. Em que pasta o git vai rodar: "git -C pasta", o último "cd pasta" do comando, ou a pasta da sessão.
pasta="$(printf '%s' "$cmd" | grep -oE 'git[[:space:]]+-C[[:space:]]+("[^"]+"|[^[:space:]]+)' | head -1 | sed -E 's/^git[[:space:]]+-C[[:space:]]+//; s/^"//; s/"$//')"
if [ -z "$pasta" ]; then
  pasta="$(printf '%s' "$cmd" | grep -oE '(^|[;&|[:space:]])cd[[:space:]]+("[^"]+"|[^[:space:];&|]+)' | tail -1 | sed -E 's/^[;&|[:space:]]*cd[[:space:]]+//; s/^"//; s/"$//')"
fi
[ -z "$pasta" ] && pasta="$cwd"
case "$pasta" in /*) ;; *) pasta="$cwd/$pasta" ;; esac
topo="$(git -C "$pasta" rev-parse --show-toplevel 2>/dev/null)" || exit 0
[ "$(cd "$topo" && pwd -P)" = "$REPO" ] || exit 0

# 3. O push leva o main? Com ramo escrito no comando, vale o que está escrito; sem ramo, vale o ramo atual.
argumentos="$(printf '%s' "$cmd" | sed -E 's/.*[[:space:]]push//; s/[|;&].*//')"
soltos=0; leva_main=0
for a in $argumentos; do
  case "$a" in
    -*) ;;
    *) soltos=$((soltos + 1))
       if [ "$soltos" -ge 2 ]; then case "$a" in main|*:main|HEAD:main|refs/heads/main|*:refs/heads/main) leva_main=1 ;; esac; fi ;;
  esac
done
if [ "$soltos" -lt 2 ]; then
  [ "$(git -C "$topo" branch --show-current 2>/dev/null)" = "main" ] && leva_main=1
fi
[ "$leva_main" = "1" ] || exit 0

a_frente="$(git -C "$topo" rev-list --count origin/main..main 2>/dev/null || echo '?')"
/usr/bin/jq -n --arg r "Push no main do rugemtugem.dev: é deploy em produção (${a_frente} commit(s) novos). Confirme se é para subir agora." \
  '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: $r}}'
