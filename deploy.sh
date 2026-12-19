#!/usr/bin/env bash
# Deploy to the Docker server: push, wait for the CI image, run it, verify.
# Settings: deploy/app.conf. Script: https://github.com/CSharpForge/app-deploy
exec "${APP_DEPLOY:-$HOME/Desktop/Projects/app-deploy/deploy-app.sh}" "$@"
