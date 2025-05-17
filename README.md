# code-blog

## Overview

**code-blog** is a blog app about code editors written in `Node.js`.
It utilizes `JSON` as a database.

## Prerequisites

- [npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm)

## Running

1. Install needed packages:

```bash
npm install
```

2. Create `.env` file e.g. from [.env.example](.env.example) and fill all the fields.

3. Create certificates, e.g. in `certs` directory (you can customize it in the `.env` file):

```bash
req -nodes -new -x509 -keyout certs/server.key -out certs/server.cert -days 365
```

4. Start a server.

For production, use:

```bash
npm start
```

For development, use:

```bash
npm run dev
```

## License

This project is licensed under the `MIT` License. See the [LICENSE](LICENSE) file for details.
