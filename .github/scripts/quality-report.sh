#!/usr/bin/env bash
# Gera o relatorio do Quality Gate L9: resumo do job e comentario no PR com o
# trecho relevante dos logs de cada etapa reprovada (sem expor segredos).
set -uo pipefail

REPORT_FILE="$(mktemp)"
SHA="$(git rev-parse --short HEAD 2>/dev/null || echo "desconhecido")"
MAX_LINES=150

icon() {
  case "$1" in
    success) echo "aprovado" ;;
    failure) echo "REPROVADO" ;;
    skipped) echo "pulado" ;;
    cancelled) echo "cancelado" ;;
    *) echo "sem resultado" ;;
  esac
}

strip_ansi() {
  sed -E 's/\x1B\[[0-9;]*[A-Za-z]//g' | cut -c1-400
}

{
  echo "<!-- quality-gate-l9 -->"
  echo "## Quality Gate L9 · commit \`${SHA}\`"
  echo ""
  echo "| Etapa | Resultado |"
  echo "| --- | --- |"
  echo "| Install (bun --frozen-lockfile) | $(icon "${OUT_INSTALL:-}") |"
  echo "| Secret scan (src/) | $(icon "${OUT_SECRETS:-}") |"
  echo "| ESLint + Prettier | $(icon "${OUT_LINT:-}") |"
  echo "| TypeScript strict | $(icon "${OUT_TYPECHECK:-}") |"
  echo "| Vitest | $(icon "${OUT_TEST:-}") |"
  echo "| Build (Vite + TanStack Start) | $(icon "${OUT_BUILD:-}") |"
} > "${REPORT_FILE}"

append_log() {
  local title="$1"
  local file="$2"
  local outcome="$3"
  local mode="$4"
  if [ "${outcome}" != "failure" ] || [ ! -s "${file}" ]; then
    return 0
  fi
  {
    echo ""
    echo "<details open><summary>${title}</summary>"
    echo ""
    echo '```text'
    if [ "${mode}" = "head" ]; then
      head -n "${MAX_LINES}" "${file}" | strip_ansi
    else
      tail -n "${MAX_LINES}" "${file}" | strip_ansi
    fi
    echo '```'
    echo ""
    echo "</details>"
  } >> "${REPORT_FILE}"
}

append_log "Install" .ci-logs/install.log "${OUT_INSTALL:-}" tail
append_log "Secret scan (arquivo:linha)" .ci-logs/secrets.log "${OUT_SECRETS:-}" head
append_log "ESLint" .ci-logs/lint.log "${OUT_LINT:-}" head
append_log "TypeScript" .ci-logs/typecheck.log "${OUT_TYPECHECK:-}" head
append_log "Vitest" .ci-logs/test.log "${OUT_TEST:-}" tail
append_log "Build" .ci-logs/build.log "${OUT_BUILD:-}" tail

if [ "$(wc -c < "${REPORT_FILE}")" -gt 60000 ]; then
  head -c 60000 "${REPORT_FILE}" > "${REPORT_FILE}.cut"
  printf '\n```\n\n_Relatorio truncado em 60 KB._\n' >> "${REPORT_FILE}.cut"
  mv "${REPORT_FILE}.cut" "${REPORT_FILE}"
fi

if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  cat "${REPORT_FILE}" >> "${GITHUB_STEP_SUMMARY}"
fi

if [ "${EVENT_NAME:-}" = "pull_request" ] && [ -n "${PR_NUMBER:-}" ]; then
  gh pr comment "${PR_NUMBER}" --body-file "${REPORT_FILE}" || echo "::warning::Nao foi possivel comentar no PR."
fi

exit 0
