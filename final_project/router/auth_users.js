const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
//write code to check is the username is valid
    let user = users.find(element => element.username == username);

    if(user) 
        return false;
    else
        return true;
}

const authenticatedUser = (username,password)=>{ //returns boolean
//write code to check if username and password match the one we have in records.
    let user = users.find(element => element.username == username);
    if(user) {
        if(user.password === password) {
            return true;
        }
        else {
            return false;
        }
    }
    return false;
}

//only registered users can login
regd_users.post("/login", (req,res) => {
    const {username, password} = req.body;
    if(!username || !password) {
        return res.status(400).send("Please make sure you enter both username and password");
    }

    if(authenticatedUser(username, password)) {
        let accessToken = jwt.sign({
            data: password
        }, 'access', { expiresIn: 60 * 60 });

        // Store access token and username in session
        req.session.authorisation = {
            accessToken, username
        }
        return res.status(200).send("User successfully logged in");
    } else {
        return res.status(208).json({ message: "Invalid Login. Check username and password" });
    }
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const review = req.query.review;
    const username = req.session.authorisation?.username;

    if (!username) {
        return res.status(401).json({ message: "User not logged in" });
    }
    if (!review) {
        return res.status(400).json({ message: "Review query parameter is required" });
    }
    
    if (!books[isbn]) {
        return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    }
    
    // Adds a new review for this username or updates their existing one
    books[isbn].reviews[username] = review;
    
    return res.status(200).send(
        `The review for the book with ISBN ${isbn} has been added/updated: ${JSON.stringify(books[isbn].reviews[username])}`
    );
});

regd_users.delete("/auth/review/:isbn", (req, res) => {
    const username = req.session.authorisation?.username;
    const isbn = req.params.isbn;
 
    if (!username) {
        return res.status(401).json({ message: "User not logged in" });
    }
    
    if (!books[isbn]) {
        return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    }

    if (!books[isbn].reviews[username]) {
        return res.status(404).json({ message: "No review found for this user on this book" });
    }
    
    delete books[isbn].reviews[username];
    return res.status(200).send(`Reviews for the ISBN ${isbn} posted by the user ${username} deleted.`);
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
