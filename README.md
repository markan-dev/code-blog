# code-blog

## Overview

**code-blog** is a blog app about code editors written in `Node.js`.

It uses a custom [wrapper](src/json/db.js) to a query `.json` file like an `SQL` database:

```JavaScript
function matchObject(obj, filter) {
    return Object.entries(filter).every(
        ([fieldName, value]) => obj[fieldName] === value,
    );
}

const allComments = connect
    .select("*")
    .from("comments")
    .leftJoin("users", "authorId")
    .where((r) => matchObject(r, filter))
    .fetch_all();
```

![showcase](examples/showcase.gif)

## Prerequisites

- [npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm)

## Running

1. Install needed packages:

```bash
npm install
```

2. Create a `.env` file (see the [.env.example](.env.example)).

3. Create certificates, e.g. in the `certs` directory:

```bash
mkdir certs
openssl req -nodes -new -x509 -keyout certs/server.key -out certs/server.cert -days 365
```

> **Note** You can change the certs directory in the `.env` file

4. Start a server.

**For production**:

```bash
npm start
```

**For development**:

```bash
npm run dev
```

## License

This project is licensed under the `MIT` License. See the [LICENSE](LICENSE) file for details.
