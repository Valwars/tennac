## API CONFIG

```dotenv
JWT_SECRET='...'
MONGO_URI='...'
MAIL=brenda28@ethereal.email
MAIL_PASSWORD=b1wGaDxRksQxR4m1wK
```

## CLIENT CONFIG (DEV ONLY)

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api
```

## DEV SETUP - SERV

```shell
npm install
npm run start
```

## DEV SETUP - CLIENT

```shell
cd client 
npm install
npm run dev
```

## NETLIFY PREVIEW
Only the client build and the api are uploaded to netlify prod
```shell
npm run preview
```