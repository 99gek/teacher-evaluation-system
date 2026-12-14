<div align="center">

<img src="public/favicon.svg" width="96" alt="Academic cap, the logo of the system">

# Automated Teacher Evaluation System

Students, professors and TAs evaluate each faculty member in one short form.<br>
The system makes one score from all the answers.

![Node.js 26](https://img.shields.io/badge/Node.js-26-1d3f8f?logo=nodedotjs&logoColor=white)
![Express 5](https://img.shields.io/badge/Express-5-1d3f8f?logo=express&logoColor=white)
![PocketBase 0.43](https://img.shields.io/badge/PocketBase-0.43-1d3f8f?logo=pocketbase&logoColor=white)
![Bootstrap 5.3](https://img.shields.io/badge/Bootstrap-5.3-1d3f8f?logo=bootstrap&logoColor=white)

[Start](#start) · [Sample accounts](#sample-accounts) · [How the score works](#how-the-score-works) · [Settings](#settings) · [Code structure](#code-structure)

<img src="docs/home.png" width="860" alt="Home page of the system, with an example of the evaluation form">

</div>

Software Engineering project, Level 3, ECU.

## What it does

| User class | Functions |
| --- | --- |
| **Student** | Evaluates each faculty member one time in a period, and can add a comment. No page shows the name of the student. |
| **Professor** | A faculty member who teaches courses. Evaluates co-teachers. Sees their own score, the average of each question and the comments. |
| **TA** | A faculty member who assists the professor of a course. Has the same functions as a professor. |
| **Administrator** | Keeps the accounts, faculties, courses, questions and periods. Makes and prints the reports. Does not evaluate. |

Each course has one professor and any number of TAs. Each course and each faculty member belongs to one faculty.

All pages operate on a phone and on a computer, in light mode and in dark mode.

## Start

You need [Node.js](https://nodejs.org) 26.15.0 LTS, and an internet connection for the first start. Linux and macOS also need the program `unzip`.

```
git clone https://github.com/99gek/teacher-evaluation-system.git
cd teacher-evaluation-system
npm install
npm run dev
```

Then open **http://localhost:3000**. Press Ctrl+C to stop.

The first start downloads PocketBase (about 12 MB), makes the `.env` file with a random database password and loads the sample data. For the next starts, `npm start` is sufficient.

## Sample accounts

The password of each account is `password123`. The persons are not real.

| User class | Email | Name |
| --- | --- | --- |
| Administrator | `nadiafathy@ecu.edu.eg` | Nadia Fathy |
| Student | `202400001@ecu.edu.eg` | Omar Hassan |
| Professor | `monaadel@ecu.edu.eg` | Mona Adel |
| TA | `karimsamy@ecu.edu.eg` | Karim Samy |

A student email is the 9-digit student ID. A staff email is a name. [Test.md](Test.md) has all the accounts and a quick check of the system.

## How the score works

The system calculates the average of each group, and each group has a fixed weight. If one group gives no answers, the score is the average of the other group. The administrator does not evaluate.

| Group | Weight | Example average |
| --- | ---: | ---: |
| Students | 70% | 4.60 |
| Faculty members (professors and TAs) | 30% | 3.20 |
| **Overall score** | | **4.18** |

## Settings

The settings are in `.env`. Restart the server after a change.

| Setting | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3000` | Port of the web server |
| `SCORING` | `weighted` | `weighted`: students 70%, faculty members 30%. `simple`: average of all answers. |
| `HTTPS` | `false` | Set to `true` when the users open the system through HTTPS. The session cookie is then sent only over HTTPS. |
| `PB_HTTP` | `127.0.0.1:8090` | Address of PocketBase. It must stay on 127.0.0.1, so that only the web server can use the database. |
| `PB_ADMIN_EMAIL`, `PB_ADMIN_PASSWORD` | made by setup | PocketBase superuser that the web server uses. Do not share the password. |

`npm run reset` deletes all data and loads the sample data again. Stop the server first.

To load the sample data into an empty database by hand, start the system and run `npm run seed` in a second terminal.

## Backup and restore

All data is in the folder `pb/pb_data`.

Backup:

1. Stop the server (Ctrl+C).
2. Copy the folder `pb/pb_data` to a safe place. Put the date in the name of the copy.
3. Start the server again with `npm start`.

Restore:

1. Stop the server.
2. Delete the folder `pb/pb_data`.
3. Copy the backup folder back to `pb/pb_data`.
4. Start the server.

Keep the `.env` file together with the backup. The superuser password in `.env` must match the password in the database.

## Code structure

The code follows the MVC pattern. The routes are in `src/app.js`.

```
src/
  app.js            routes and the objects of the system (composition root)
  server.js         starts PocketBase and the web server
  listen.js         opens the port of the web server
  config.js         reads .env
  core/             Database, Session, View, errors
  models/           User (Admin, Student, Faculty: Professor or TA), FacultyUnit, Course, Period, Question, Evaluation, Notification, Report
  repositories/     read and write one table each through Database
  services/         rules of each function (accounts, faculties, courses, questions, periods, evaluations, notifications)
  reports/          scoring methods, ReportGenerator, NotificationObserver
  controllers/      one controller for each group of pages
  views/            page templates and shared parts
public/             design system (css/app.css), light or dark mode (js/theme.js) and a small script (js/app.js)
pb/pb_migrations/   tables of the database
scripts/            setup, sample data, PocketBase start
```

Design patterns:

- Singleton: `Database` is the only connection to PocketBase. Only the repositories use it.
- Delegation and Strategy: `ReportGenerator` gives the calculation of the overall score to a `ScoringStrategy` (`WeightedStrategy` or `SimpleAverageStrategy`). `ScoringStrategyFactory` makes the strategy that `SCORING` names. To add a method, add one class and one line in the factory.
- Observer: when `ReportGenerator` makes a report, it tells its observers. `NotificationObserver` then sends the faculty member a notification that the report is ready. The system sends one notification for each faculty member and period.

## User guide

### Administrator

The home page shows the open period, the number of active students and faculty members, and a link to each function. Use Students and Faculty members to add, edit, activate and delete accounts. Each faculty member has a position (Professor or TA) and a faculty. Use Faculties to add a faculty or change its name. The first faculty is Computer Science. Use Courses to add a course and to select its faculty, its professor and its TAs. An account with evaluations or with a course is deactivated, not deleted. Use Questions to add and edit the evaluation questions. A question that has answers cannot change: deactivate it and add a new one. Use Periods to add a period and to open or close it. Only one period can be open. Open the report of a faculty member with Report in the Faculty members list, and select a different period if necessary. The administrator does not evaluate. Use Print on the report to print it or save it as PDF.

### Student

The home page shows the open period and the list of faculty members. Select Evaluate, choose a score from 1 to 5 for each question and add a comment if you want. Then select Submit. You can evaluate each faculty member one time in each period. The faculty member can read your comment but cannot see your name.

### Professor and TA

A professor teaches courses. A TA assists the professor of a course. Both have the same functions in the system.

The home page shows your new notifications and your result for the open period, or for the last period if none is open. The result has the overall score, the average of each group, the average of each question and the student comments. You can also evaluate your co-teachers from the home page. You cannot evaluate yourself.
