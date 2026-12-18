#!/bin/sh
# Dumps the FluentPilot database into /backups once at start and then every
# BACKUP_INTERVAL_HOURS, keeping BACKUP_KEEP_DAYS days of dumps. Runs in the
# "backup" service of docker-compose.yml; PG* variables come from there.
set -eu

interval_hours="${BACKUP_INTERVAL_HOURS:-24}"
keep_days="${BACKUP_KEEP_DAYS:-14}"

until pg_isready -q; do sleep 5; done

while true; do
    stamp="$(date +%Y-%m-%d_%H%M%S)"
    file="/backups/fluentpilot_${stamp}.dump"
    # Write to a temporary name first so a half-written dump never looks complete.
    if pg_dump --format=custom --file="${file}.partial"; then
        mv "${file}.partial" "${file}"
        echo "backup_written file=${file} bytes=$(wc -c < "${file}")"
    else
        rm -f "${file}.partial"
        echo "backup_failed stamp=${stamp}" >&2
    fi
    find /backups -name 'fluentpilot_*.dump' -mtime "+${keep_days}" -print -delete
    sleep "$((interval_hours * 3600))"
done
