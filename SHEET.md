<!-- Written by instructor tooling from the same source as the chat's formula sheet. -->
# דף נוסחאות: על איזה נתונים זה אומן?

הערכים האישיים שלכם (מזהה הקופה וההופעה) בראש ההודעה הראשונה של הצ׳אט. מה שבסוגריים משולשים, כמו `<name>`, מחליפים בערך שלכם, בלי הסוגריים.

## 1. הטרמינל וה־Codespace

ה־Codespace הוא מחשב Linux בענן שנפתח בדפדפן: למעלה עורך קבצים, ולמטה טרמינל שבו מקלידים פקודות. בפרק הזה הפקודות הבסיסיות של הטרמינל, שמשמשות בכל השלבים.

| פקודה | מה היא עושה, והארגומנטים |
|---|---|
| ‏`Ctrl+C` | עוצר את מה שרץ בטרמינל הזה |
| ‏`↑`, ואז `Enter` | מריץ שוב את הפקודה הקודמת |
| ‏`+` בחלונית הטרמינל | טרמינל נוסף. באחד רצה האפליקציה, בשני שאר הפקודות, ובשלישי, כשצריך, ‏MLflow |
| הלשונית `PORTS` | הפורטים של ה־Codespace. סמל הגלובוס בשורה של 3000 פותח את האפליקציה, ובשורה של 5000 את MLflow |
| ‏`cd "$CODESPACE_VSCODE_FOLDER"` | חזרה לתיקייה הראשית של ה־repository. כל הפקודות רצות ממנה |
| ‏`cat <file>`, ‏`head -<n> <file>` | מדפיס קובץ; או רק את n השורות הראשונות שלו. למשל `head -5 notes.txt` |
| ‏`find <folder> -type f` | כל הקבצים שבתיקייה, גם בתיקיות שבתוכה |
| ‏`grep <text> <file>` | רק השורות של הקובץ שיש בהן את הטקסט. עם `-E`, כמה מילים שמופרדות בקו אנכי: שורות שיש בהן אחת מהן. למשל `grep error app.log` |
| ‏`md5sum <file>` | ה־md5 של קובץ: מספר שנגזר מהתוכן שלו. תוכן זהה, ‏md5 זהה |
| ‏`cp <from> <to>`, ‏`mv <from> <to>` | מעתיק קובץ, מעל מה שהיה ב־`<to>`; מעביר קובץ, או משנה את השם שלו |
| ‏`echo "<text>" > <file>` | כותב שורה לקובץ, במקום מה שהיה בו |
| ‏`echo $<VAR>` | מדפיס משתנה סביבה. ב־Codespace הזה, ‏`MLFLOW_TRACKING_URI` הוא המקום שבו נשמרים ה־runs של הצוות. למשל `echo $HOME` |

## 2. האפליקציה והנתונים

האפליקציה של התרגיל היא קופת כרטיסים קטנה ב־`Node.js`: היא מוכרת כרטיסים להופעה אחת, ומציגה צפי אי־הגעה למופע של מחר. בפרק הזה הקבצים שלה, הנתונים שהמודל לומד מהם, והאחסון המשותף של הצוות.

| פקודה | מה היא עושה, והארגומנטים |
|---|---|
| ‏`app/` | האפליקציה. ‏`node --env-file=office.env app/server.js` מפעיל אותה על פורט 3000. הדגל `--env-file` טוען את המשתנים שבקובץ, כמו `OFFICE_ID` |
| לוח צפי אי־הגעה | בדף של האפליקציה: אחוז בעלי הכרטיסים שצפויים לא להגיע מחר, כמה כרטיסי המתנה האפליקציה משחררת במקומם, ומספר ה־run של המודל. האפליקציה מחשבת אותו מהקובץ `model/noshow.json`, וקוראת אותו מחדש בכל ריענון |
| ‏`src/` | הקוד של ה־pipeline, ב־Python: ‏`prepare.py` הניקוי (הפונקציה `load_sales` קוראת עונה של מכירות), ‏`validate.py` החוזה של הנתונים, ‏`train.py` ו־`evaluate.py` |
| ‏`data/sales.csv` | המכירות של עונה, שורה לכל כרטיס. ‏`days_before`: ימים מהקנייה עד המופע (המכירה של מופע נפתחת 180 יום לפניו). ‏`price`: המחיר. ‏`prev_no_shows`: כמה פעמים הקונה לא הגיע בעבר. ‏`channel`: איפה קנה. ‏`group_size`: כמה כרטיסים בקנייה. ‏`no_show`: ‏1 אם לא הגיע |
| ‏`data/holdout.csv` | קובץ קטן וקבוע, לבדיקה של המודל: השבועות האחרונים, כפי שהאפליקציה רשמה אותם. הוא ב־Git |
| ‏`app/tomorrow.csv` | אלף בעלי הכרטיסים למופע של מחר. מי מהם יגיע, יודעים רק אחרי המופע |
| ‏`incoming/` | מה שהספק שלח |
| ‏`params.yaml` | הפרמטרים של האימון: ‏`seed`, איך מחלקים את העונה לאימון ולבדיקה, ו־`alpha`, כמה המודל פשוט |
| ‏`/workspaces/team` | האחסון המשותף של הצוות, שהגיע עם ה־Codespace: ‏`storage/`, ה־remote של DVC, ו־`mlflow.db`, ה־runs של MLflow. בחברה אלה S3 ושרת MLflow |
| ‏`df["<column>"] = df["<column>"] <op> <number>` | ‏pandas: משנה עמודה שלמה של טבלה. במקום `<op>` כותבים אחד מ־`+`, ‏`-`, ‏`*` או `/`. למשל `df["price"] = df["price"] * 1.17` |

## 3. ‏Git

‏Git שומר את ההיסטוריה של הקבצים כ־commits. בפרק הזה שומרים שינויים, קוראים את ההיסטוריה, מחזירים קובץ לגרסה שלו ב־commit, ועוברים בין branches.

| פקודה | מה היא עושה, והארגומנטים |
|---|---|
| ‏`git status --short` | מה השתנה מאז ה־commit האחרון: ‏`A` נוסף, ‏`M` שונה, ‏`D` נמחק, ‏`??` חדש ש־Git לא עוקב אחריו |
| ‏`git add -A` | מוסיף לשמירה הבאה את כל הקבצים ששונו |
| ‏`git add <file>` | מוסיף לשמירה הבאה רק את הקובץ הזה. למשל `git add README.md` |
| ‏`git commit -m "<message>"` | שומר commit עם הודעה, מכל מה שנוסף עם `git add`. למשל `git commit -m "fix typo"` |
| ‏`git log --oneline`, ‏`git log --oneline -<n>` | ה־commits, שורה לכל אחד: המספר המקוצר שלו וההודעה. ‏`-<n>`: רק n האחרונים |
| ‏`git rm --cached <file>` | ‏Git מפסיק לעקוב אחרי הקובץ. הקובץ עצמו נשאר בתיקייה |
| ‏`git checkout HEAD <file>` | מחזיר קובץ לגרסה שלו ב־commit האחרון (`HEAD`), גם בתיקייה וגם במה שמחכה ל־commit, ומבטל את השינויים בו שלא נשמרו |
| ‏`git branch -a` | ה־branches: שלכם, ושל GitHub (`remotes/origin/...`) |
| ‏`git switch <branch>` | עובר ל־branch אחר: הקבצים בתיקייה מתחלפים לגרסה שלו |
| ‏`git checkout <commit>` | מביא לתיקייה את הקבצים של commit ישן. ‏Git כותב `detached HEAD`: אתם על commit, ולא על branch |

## 4. ‏DVC

‏DVC שומר גרסאות של קבצי נתונים ושל מודלים, מעל Git: הקובץ עצמו במטמון ובאחסון משותף, וב־Git רק קובץ קטן שמצביע עליו. בפרק הזה הפקודות שלו, המבנה של קובץ מצביע, והמבנה של `dvc.yaml`.

| פקודה | מה היא עושה, והארגומנטים |
|---|---|
| ‏`dvc init` | מתחיל DVC ב־repository: יוצר את התיקייה `.dvc`, עם קובץ ההגדרות שלה |
| ‏`dvc config core.autostage true` | מפעיל את autostage: מעכשיו DVC מריץ `git add` בעצמו על הקבצים שהוא כותב כש־`dvc add` ו־`dvc repro` רצים: מצביעים, ‏`.gitignore` ו־`dvc.lock`. שינויים בהגדרות של DVC, כמו remote, הוא לא מוסיף. ההגדרה נכתבת ב־`.dvc/config` |
| ‏`dvc add <file>` | ‏DVC מתחיל לעקוב אחרי הקובץ, או שומר גרסה חדשה שלו: מעתיק אותו למטמון (`.dvc/cache`), כותב את המצביע `<file>.dvc`, ומוסיף את הקובץ ל־`.gitignore`. עם autostage, הוא גם מריץ `git add` על המצביע ועל ה־`.gitignore`. למשל `dvc add images.zip` |
| ‏`dvc remote add -d <name> <url>` | אחסון משותף בשם `<name>`. ‏`-d`: ברירת המחדל של push ו־pull. ‏`-f`: מחליף remote קיים באותו שם. ‏`<url>` הוא תיקייה, או כתובת כמו `s3://bucket/path`. נכתב ב־`.dvc/config` |
| ‏`dvc push` | מעתיק ל־remote את מה שבמטמון ועוד לא נמצא שם |
| ‏`dvc pull` | מביא מה־remote את מה שחסר במטמון, ושם בתיקייה את הגרסאות שהמצביעים אומרים: ‏`dvc fetch`, ואחריו `dvc checkout` |
| ‏`dvc checkout` | שם בתיקייה את הגרסאות שהמצביעים אומרים, מהמטמון בלבד |
| ‏`dvc status` | מה השתנה: נתונים, ושלבים של ה־pipeline שצריך להריץ. ‏`Data and pipelines are up to date.`: אין הבדל |
| ‏`dvc status -c` | האם כל מה שבמטמון נמצא גם ב־remote. ‏`-c` הוא cloud |
| ‏`dvc repro` | מריץ את ה־pipeline: רק שלבים שמשהו ב־deps או ב־params שלהם השתנה, לפי הסדר. כותב את `dvc.lock`, עם ה־md5 של כל קלט ופלט |
| ‏`dvc dag` | מצייר את שלבי ה־pipeline ואת התלויות ביניהם |
| ‏`dvc metrics show <file>` | המדדים שבקובץ. בלי `<file>`: מכל קבצי המדדים |
| ‏`dvc metrics diff`, ‏`dvc metrics diff <a> <b>` | ההבדל במדדים בין ה־commit האחרון לתיקייה; או בין שני commits, ‏`<a>` לפני `<b>` |

**המבנה של קובץ מצביע, ‏`<file>.dvc`:**

```yaml
outs:
- md5: <the md5 of the content>
  size: <bytes>
  hash: md5
  path: <the file's name>
```

**המבנה של `dvc.yaml`:**

```yaml
stages:
  <stage>:
    cmd: <the command it runs>
    deps:            # files it reads: a change runs it again
      - <file>
    params:          # keys of params.yaml it depends on
      - <section>.<key>
    outs:            # files it writes; DVC keeps them in its cache
      - <file>
    metrics:         # numbers it writes; kept in Git
      - <file>.json:
          cache: false
```

## 5. ‏MLflow

‏MLflow רושם כל אימון כ־run: הפרמטרים, המדדים, ו־tags שמוסיפים לו. בפרק הזה הממשק שלו בדפדפן, והפקודות שקוראות runs בטרמינל.

| פקודה | מה היא עושה, והארגומנטים |
|---|---|
| ‏`mlflow ui --backend-store-uri <uri> --port <port>` | אתר שמציג את ה־runs שב־`<uri>`, על הפורט. כאן `<uri>` הוא `$MLFLOW_TRACKING_URI`. רץ עד Ctrl+C |
| ‏experiment | קבוצה של runs. כל ה־runs של התרגיל, שלכם ושל הצוות, בניסוי `noshow` |
| ‏run | אימון אחד: מספר (Run ID), שם, זמן, ‏Parameters, ‏Metrics ו־Tags. בממשק: ‏**Model training**, ‏**Experiments**, הניסוי, ולחיצה על השם של ה־run פותחת את הדף שלו |
| ‏`git_commit`, ‏`data_md5` | שני ה־tags ש־`src/train.py` מוסיף לכל run: ה־commit שהאימון התחיל ממנו, וה־md5 של הנתונים, מתוך `data/sales.csv.dvc` |
| ‏`mlflow experiments search` | הניסויים: המספר (Experiment Id) והשם |
| ‏`mlflow runs list --experiment-id <id>` | ה־runs של ניסוי: התאריך, השם, והמספר המלא |
| ‏`mlflow runs describe --run-id <id>` | כל מה שנרשם ב־run, כ־JSON |

## 6. פקודת המדידה: `./probe <name>`

זו הפקודה היחידה שהתרגיל מביא איתו: היא שואלת את האפליקציה מה הצפי שלה למופע של מחר, ומשחקת את הערב עצמו, לפי מי שהגיע באמת. מריצים אותה כשהאפליקציה רצה, ומדביקים בצ׳אט את שורת ה־`SUMMARY` שהיא מדפיסה.

| פקודה | מה היא עושה, והארגומנטים |
|---|---|
| ‏`./probe <name>` | מודד פעם אחת, ומסיים. השם כתוב בכל שלב |
| ‏`the forecast` | מספר ה־run של המודל שבאפליקציה, הצפי, וכמה כרטיסי המתנה האפליקציה משחררת |
| ‏`the night` | כמה מבעלי הכרטיסים הגיעו, ועוד כל בעלי כרטיסי ההמתנה |
| ‏`seats` | כמה מושבים נתפסו: ‏`#` מושב תפוס, ‏`.` מושב ריק |
| ‏`empty seats`, ‏`left outside` | מושבים שנשארו ריקים; בעלי כרטיסי המתנה שלא היה להם מקום. כל צפי שגוי עולה באחד מהם |
| ‏`SUMMARY` | שורה אחת, מתחת ל־`paste this line in the chat`: ‏`id` המזהה, ‏`model` ה־run, ‏`forecast` הצפי באחוזים, ‏`standby` כרטיסי ההמתנה, ‏`came` מי שהגיע, ‏`empty` ו־`outside` |
