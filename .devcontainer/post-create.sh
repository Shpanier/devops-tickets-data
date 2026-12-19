#!/bin/bash
# The Codespace's setup: the exercise's Python packages, in the versions of requirements.txt, and the team's shared
# storage in /workspaces/team (the DVC remote and the MLflow runs the team already has; in a company these are S3 and
# an MLflow server).
set -e
pip install --disable-pip-version-check --no-cache-dir -q -r requirements.txt
if [ ! -d /workspaces/team ]; then
  sudo mkdir -p /workspaces/team
  sudo chown "$(id -u):$(id -g)" /workspaces/team
  tar xzf .devcontainer/team.tar.gz -C /workspaces
fi
git config --global advice.detachedHead false
echo "ready: dvc $(dvc --version), $(mlflow --version), node $(node --version)"
