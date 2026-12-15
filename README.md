# SheAPP API

The backend for the SheAPP app, built with Django and Django REST Framework. It handles accounts and stores each user's health data. Every user can only read and change their own data.

## Setup

You need Python 3.10 or newer.

```bash
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac and Linux

pip install django djangorestframework djangorestframework-simplejwt django-cors-headers
python manage.py migrate
python manage.py runserver
```

The API runs at `http://127.0.0.1:8000/api/`.

## Endpoints

| Method | Path | What it does | Login needed |
|---|---|---|---|
| POST | `/api/register/` | Create an account (`name`, `email`, `password`) | No |
| POST | `/api/login/` | Get access and refresh tokens (`username` is the email) | No |
| POST | `/api/token/refresh/` | Get a new access token | No |
| GET, PATCH, DELETE | `/api/me/` | Read or rename the account, or delete it with the password | Yes |
| GET, POST, DELETE | `/api/medicines/` | Medicine reminders | Yes |
| GET, POST, DELETE | `/api/notes/` | Notes | Yes |
| GET, POST, DELETE | `/api/moods/` | Mood log | Yes |
| GET, PUT | `/api/cycle/` | Cycle settings | Yes |
| GET, PUT | `/api/water/` | Water glasses per day (`?date=YYYY-MM-DD`) | Yes |

Send the access token as `Authorization: Bearer <token>`. Deleting an account removes all of that user's data.

## Security notes

- Passwords are hashed and checked with Django's password validators
- Sign-up and login are rate limited
- Access tokens last 30 minutes and refresh tokens 30 days

Before deploying:

- Move `SECRET_KEY` out of `settings.py` into an environment variable
- Set `DEBUG = False` and set `ALLOWED_HOSTS`
- Serve the API over HTTPS only
- Replace the local CORS rule with your real website address
- Use a production database, not the default SQLite file
- Never commit `db.sqlite3`, `.env` files or the `venv` folder

