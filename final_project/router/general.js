const express = require('express');
let books = require("./booksdb.js");
const { default: axios } = require('axios');
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios');

public_users.post("/register", (req,res) => {
    const {username, password} = req.body;

    if(!username || !password) {
        return res.status(400).send("Please make sure you enter both username and password");
    }

    if(isValid(username)) {
        users.push({"username": username, "password": password});
            return res.status(200).json({message: "User successfully registered. Now you can login"});
    } 
    else {
        return res.status(409).json({message: "User already exists!"});
    }
});

// Get the book list available in the shop
public_users.get('/', async function (req, res) {
  //Write your code here
  try {
    const response = await axios.get('http://localhost:5000/');
    return res.status(200).json(response.data);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching books" });
  }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',async function (req, res) {
try {
  const isbn = req.params.isbn;

  const response = await axios.get('http://localhost:5000/');
  const book = response.data[isbn];

  if (book) {
    return res.status(200).send(`Book ${isbn} successfully retrieved: ${JSON.stringify(book, null, 4)}`);
  } else {
    return res.status(404).send("Book not found");
}
}
catch(error) {
    return res.status(500).json({message: "Error encountered"});
}
    
});
  
// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
    try {
    const author = req.params.author;

    let matchingBooks = [];
    const response = await axios.get('http://localhost:5000/');
    Object.values(response.data).forEach(element => {
    if (element.author.toLowerCase() === author.toLowerCase()) {
        matchingBooks.push(element);
    }
    });

    if(matchingBooks.length > 0) {
        return res.status(200).send(`Book by author ${author} successfully retrieved: ${JSON.stringify(matchingBooks)}`);
  }
  else {
     return res.status(404).send("Book not found");
  }
}
  catch(error) {
      return res.status(500).json({message: "Error encountered"});
  }
});

// Get all books based on title
public_users.get('/title/:title', async function (req, res) {
    try{
    const title = req.params.title;

    let matchingBooks = [];
    const response = await axios.get('http://localhost:5000/');
    Object.values(response.data).forEach(element => {
        if (element["title"].toLowerCase() === title.toLowerCase()) {
            matchingBooks.push(element);
        }
    });

    if(matchingBooks.length > 0) {
        res.status(200).send(`Book titled ${title} successfully retrieved: ${JSON.stringify(matchingBooks)}`);
  }
  else {
    res.status(404).send("Book not found");
  }
}
catch(error) {
    return res.status(500).json({message: "Error encountered"});
}
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
    const isbn = req.params.isbn;

    let book = books[isbn];
  
    if(book) {
        
        const reviews = book.reviews;
        if (Object.keys(reviews).length > 0) {
            return res.status(200).send(`Reviews for book ${isbn} are: ${JSON.stringify(reviews)}`);
        } else {
            return res.status(404).send("No reviews yet");
        }
    }
    else {
      res.status(404).send("Book not found");
    }
});


module.exports.general = public_users;
