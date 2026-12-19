# The box office: what data was this trained on?

A small web app in Node.js: a box office that sells tickets to one concert. This version also shows a no-show forecast
for tomorrow's show, from a model that a Python pipeline trains. In this exercise you put the data under version
control with DVC, build the pipeline, and find out where a model came from with MLflow.

The exercise runs in the REINS Edu chat. Its first message is the formula sheet (also here: `SHEET.md`) and your
personal values; then come the steps. Every command runs in the terminal, from this folder
(`cd "$CODESPACE_VSCODE_FOLDER"` brings you back here).

| Folder or file | What it is |
|---|---|
| `app/` | The box office: `node --env-file=office.env app/server.js` |
| `src/` | The pipeline's code: `prepare.py` (cleaning), `validate.py` (the data contract), `train.py`, `evaluate.py` |
| `data/sales.csv` | The sales of season 2025: what the model trains on |
| `data/holdout.csv` | A small, fixed test set: the last weeks, recorded by the box office |
| `incoming/` | What the supplier sent |
| `pipeline-draft.yaml` | A draft of the pipeline: yours to complete |
| `params.yaml` | The training's parameters |
| `probe` | The measuring command: `./probe <name>` plays tomorrow's show with the box office's forecast |
| `SHEET.md` | The formula sheet: every command of the exercise, with its arguments |
