# code-blog

This is a blog about code editors written in Node js.
It utilizes JSON as a database.

# Running

Currently, there is no production version; you have to use `dev` option:

`npm install`
`npm run dev`

## .ENV file

You have to create `.env` file e.g. from .env.example, and fill all the fields.

### Certificates

You must create certificates, e.g., in ./certs directory (you can customize it in the .env file).

In openssl:

`openssl req -nodes -new -x509 -keyout certs/server.key -out certs/server.cert -days 365`

# License

This project is licensed under the MIT License. Please see `LICENSE` file for details.