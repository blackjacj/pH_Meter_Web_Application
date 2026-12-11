# pH Meter Application

## Highlights
 - Makes running pH dependent experiments for chemistry labs much easier!
 - Displays real time pH readings on graphs to show how the pH level of a substance changes over time.
 - Supports up to 12 pH meters at once, using one Arduino and a multiplexer.
 - Includes an instruction page that shows how to set up the Arduino pH meters.

## Overview

This project is an independently developed full-stack application that lets a chemistry lab run pH tests with a DIY Arduino setup. Each user has an account. They can start a test, watch up to 12 live line graphs update every second, and save the readings to a database. Tests can be named, searched, edited, and deleted, and the results can be downloaded as a CSV file.

## Live web application demo!
[Click here to try it out!](https://ph-monitor-jwnr.onrender.com)
This live website uses fake pH readings, so no arduino plug in is needed.

## Features

- **Live graphs:** One graph per meter, updated every second while a test runs.
- **Test length:** The user sets how long a test runs, and it stops by itself when the time is up.
- **Accounts:** Register, log in, log out, change password, and delete account.
- **Password reset:** A reset link is sent by email. (for local application only)
- **Tests page:** View, search by date, rename, add notes, and delete saved tests.
- **CSV export:** One row per second, with a column for each meter that was used. The header has the date, time, and test name.
- **How To page:** Explains how to use the application.
- **Arduino Setup page:** Explains how to build and connect the pH meters.

## Technologies Used

- **Frontend:** Angular 17, Angular Material, Chart.js (ng2-charts)
- **Backend:** Python, Flask, flask-smorest, Marshmallow
- **Authentication:** JWT (flask-jwt-extended)
- **ORM:** SQLAlchemy
- **Database:** SQLite, PostgreSQL for the live demo
- **Testing:** pytest, Postman
- **Hardware:** Arduino Leonardo, DFRobot Gravity pH sensor kits (SEN0161), DFRobot signal isolators (DFR0504), CD74HC4067 multiplexer

## Installation

Clone the repository:

```bash
git clone https://github.com/blackjacj/pH_Meter_Web_Application.git
cd pH_Meter_Web_Application
```

### Backend

```bash
cd Backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in the `Backend` folder:

```
JWT_SECRET_KEY=your-long-random-secret
MAIL_ADDRESS=your-gmail-address
MAIL_APP_PASSWORD=your-gmail-app-password
APP_BASE_URL=http://localhost:4200
```

(The email address and password are used for the forgot and reset password function)
Do not upload the `.env` file to GitHub.

Start the backend:

```bash
python app.py
```

For the lab computer, a production server is better:

```bash
pip install waitress
waitress-serve --listen=127.0.0.1:5000 --call app:create_app
```

### Frontend

The frontend was generated with Angular CLI version 17.3.17.

```bash
npm install -g @angular/cli@17.3.17
cd Frontend
npm install
ng serve --open
```

To run it all the time in the lab, build it once and serve the files:

```bash
ng build
npx serve -s dist/<your-project-name>/browser -l 4200
```

Then open `http://localhost:4200`.

## Run and Build Files
- **Start pH Monitor.bat**: Runs the commands to start the application with a desktop shortcut
- **Rebuild Angular.bat**: Rebuilds the angular frontend if changes are made. Only needs to be ran once per change.

## Security

- Passwords are hashed.
- Every route except register, login, and password reset needs a JWT token.
- Users can only see and change their own tests.
- Password reset links are stored hashed and expire.
- Rate limits protect the login, register, and reset routes.
- Inputs are checked on the backend with Marshmallow.

## Author

**Jake Black**

- GitHub: [blackjacj](https://github.com/blackjacj)
- LinkedIn: [Jake Black](https://www.linkedin.com/in/blackjacj/)
