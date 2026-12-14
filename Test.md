# Test guide

## Start

Node.js 26.15.0 or later is necessary. Open a terminal in this folder:

```
npm install
npm run dev
```

The first `npm run dev` needs the internet: it downloads PocketBase, makes `.env` and loads the sample data. Then open http://localhost:3000. Press Ctrl+C to stop.

## Users

The email shows the type of user:

- A student has the 9-digit student ID: `202400001@ecu.edu.eg`
- The administrator, professors and TAs have a name: `monaadel@ecu.edu.eg`. Professors and TAs are faculty members in the system, and each one belongs to the faculty Computer Science. A professor teaches courses, and a TA assists the professor. The administrator does not evaluate.

Sample courses: CS202 Database Systems (professor Mona Adel, no TA) and SE301 Software Engineering (professor Mona Adel, TA Karim Samy).

The users below are not real persons. The password of each user is `password123`.

| Email | Name | Role | Status |
| --- | --- | --- | --- |
| nadiafathy@ecu.edu.eg | Nadia Fathy | Administrator | Active |
| 202400001@ecu.edu.eg | Omar Hassan | Student | Active |
| 202400002@ecu.edu.eg | Salma Nabil | Student | Active |
| 202400003@ecu.edu.eg | Youssef Magdy | Student | Inactive: login is refused |
| monaadel@ecu.edu.eg | Mona Adel | Faculty member, Professor | Active, has a result |
| karimsamy@ecu.edu.eg | Karim Samy | Faculty member, TA | Active, no evaluations in 2026-Fall |
| hanylotfy@ecu.edu.eg | Hany Lotfy | Faculty member, Professor | Inactive: login is refused |

Open period: 2026-Fall. Closed period: 2026-Spring.

## Quick check

| No. | User | Action | Correct result |
| --- | --- | --- | --- |
| 1 | 202400003@ecu.edu.eg | Log in | "Invalid email or password." |
| 2 | 202400001@ecu.edu.eg | Evaluate Karim Samy: answer all questions, add a comment, submit | The list shows Evaluated |
| 3 | 202400001@ecu.edu.eg | Open http://localhost:3000/admin/students | The system refuses the page |
| 4 | nadiafathy@ecu.edu.eg | Faculty members, then Report for Mona Adel | Overall score 4.18, 3 evaluations |
| 5 | nadiafathy@ecu.edu.eg | Select Print, then cancel | The report stays on the screen |
| 6 | nadiafathy@ecu.edu.eg | Periods: open 2026-Spring | Refused, because 2026-Fall is open |
| 7 | nadiafathy@ecu.edu.eg | Students, Add student: use the email laylasamir@ecu.edu.eg | Refused: a student email is the 9-digit ID |
| 8 | nadiafathy@ecu.edu.eg | Faculty members, Add faculty member: use the email 202400008@ecu.edu.eg | Refused: a staff email starts with a letter |
| 9 | nadiafathy@ecu.edu.eg | Select the moon or sun button in the top bar, then open a different page | The page changes between light and dark mode, and the browser keeps the choice |
| 10 | (not logged in) | Open http://localhost:3000, then select Log in | The home page opens first, then the login page |
| 11 | monaadel@ecu.edu.eg | Log in | The notification, the courses, the score 4.18 and comments without names |
| 12 | nadiafathy@ecu.edu.eg | Faculties: add Engineering, then Edit and change the name | The list shows the new name |
| 13 | nadiafathy@ecu.edu.eg | Faculty members, Add faculty member: open the lists Position and Faculty | Professor and TA; Computer Science and the faculties that you added |
| 14 | nadiafathy@ecu.edu.eg | Courses, Add course: enter CS101, select a professor and a TA | The list shows the course with both persons |
| 15 | nadiafathy@ecu.edu.eg | Faculty members, Delete for Karim Samy, then Cancel | The system asks to deactivate, because Karim Samy has a course |

Appendix F of the project document has the 60 test cases for the manual run.

## Load the sample data again

Stop the server, then run `npm run reset`. This deletes all data in the system and loads only the sample data.
