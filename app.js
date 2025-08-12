const express = require('express');
const app = express();
const mongoose = require('mongoose');
const Listing = require("./models/listing.js");
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { render } = require('ejs');
const { listingSchema } = require('./schema.js');
const MONGO_URL = "mongodb://127.0.0.1:27017/Wanderlust";

app.set("view engine", 'ejs');
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.engine("ejs", ejsMate);
app.use(express.static('public'));
app.use(express.json());
// app.use(express.static(path.join(__dirname, "public")));


main() 
.then(() => {
    console.log("Connected to MongoDB");    
})
.catch(err => { 
    console.error("Error connecting to MongoDB:", err);
});

async function main() {
    await mongoose.connect(MONGO_URL);
}


app.use((req, res, next) => {
  console.log("🔎 Request URL:", req.method, req.url);
  next();
});


const validateListing = (req, res, next) => {
     let {error} = listingSchema.validateAsync(req.body.Listing   ); // ✅ validate the entire listing object
    if (error) {
        // console.error("Validation Error:", result.error);
        throw new ExpressError(400, "Invalid listing data");
    }else{
        next();
    }
}


// Index Route
app.get("/listings", wrapAsync (async (req, res) => {
    const allListings = await Listing.find({});
      console.log("Fetched listings:", allListings.map(l => l._id)); // Debug check

    res.render("listings/index.ejs", { allListings });
}));


// New Route
app.get("/listings/new", (req, res) => {
    res.render("listings/new.ejs");
});


// Show Route
app.get("/listings/:id", wrapAsync (async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/show.ejs", { listing });
}));



// Create Route
    app.post("/listings", validateListing, wrapAsync(async (req, res) => {
    console.log("Request Body:", req.body);
    // if (!req.body.listing) {
    //     console.log("ERROR: No 'listing' data received!");
    //     throw new ExpressError(400, "Invalid listing data - Missing 'listing' object");
    // }
    // // ✅ Now validate its fields
    // if (!newListing.title) {
    //     throw new ExpressError(400, "Title is missing");
    // }
    // if (!newListing.location) {
    //     throw new ExpressError(400, "Location is missing");
    // }
    // if (!newListing.description) {
    //     throw new ExpressError(400, "Description is missing");
    // }
    const newListing = new Listing(req.body.listing); // ✅ create it first
    await newListing.save();
    console.log("🗂️ New Listing Saved:", newListing);
    res.redirect("/listings");
}));


// Edit Route
app.get("/listings/:id/edit", wrapAsync(async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs", { listing });
}));



// Update Route
app.put("/listings/:id", validateListing, wrapAsync(async (req, res) => {
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id, req.body.listing, {new: true});
    res.redirect(`/listings/${updatedListing._id}`);
}));



// Delete Route
app.delete("/listings/:id", wrapAsync(async (req, res) => {
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log("Deleted listing:", deletedListing);
    res.redirect("/listings");
}));
 
app.get('/', (req, res) => {  
    res.send("Hi, I am root");
});




app.use((req, res, next) => {
    console.log(`[${req.method}] ${req.url}`);
    next();
});


// Error Handling Middleware if no route matches
app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

// middleware to handle 404 errors
app.use((err, req, res, next) => {
    let {statusCode = 500, message = "something went wrong"} = err;
    res.status(statusCode). render("error.ejs" , {err});
    // res.status(statusCode).send(message);
    // res.send("something went wrong!");
});

app.listen(8080, () => {
  console.log('Server is running on port 8080');
});