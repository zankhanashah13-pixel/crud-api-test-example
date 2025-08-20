// This file provides a simple in-memory repository of items that support add, update,
// get and remove operations. This supports the mock API server in providing CRUD API.

// This file uses exception to represent condition such as item not found that is to be
// updated or deleted. To facilitate the client in determining if the error is item not
// found versus something else, it provides the isItemNotFoundError method for checking
// so that the client does not have to use hard-coded magic strings.
const crypto = require('crypto');

class InMemoryRepo {
    static itemNotFoundErrorMessage = "The specified item could not be found";

    constructor() {
        this.items = [];
    }
    
    addNew(item) {
        // use random UUID as id for new item but can be replaced by an auto-incrementer
        // depending on the expected API behavior
        const newItemID = crypto.randomUUID();   
        const newItem = { id: newItemID, ...item };
        this.items.push(newItem);
        return newItemID;
    }
    
    getById(id) {
        const index = this.items.findIndex(item => item.id === id);
        if (index === -1)
            throw this.itemNotFoundErrorMessage;

        return this.items[index];
    }

    getByProp(propName, propValue) {
        const index = this.items.findIndex(item => item[propName] === propValue);
        if (index === -1)
            throw this.itemNotFoundErrorMessage;

        return this.items[index];
    }
    
    getAll() {
        return this.items;
    }

    update(item) {
        const index = this.items.findIndex(i => i.id === item.id);
        if (index === -1)
            throw this.itemNotFoundErrorMessage;
    
        this.items[index] = item;
    }
    
    delete(id) {
        const index = this.items.findIndex(i => i.id === id);
        if (index === -1)
            throw this.itemNotFoundErrorMessage;
        this.items.splice(index, 1);
    }

    // pass the error/exception string returned by any method of this class to
    // determine if it is item not found error or something else 
    isItemNotFoundError(errorMessage){
        return errorMessage == this.itemNotFoundErrorMessage;
    }
}

module.exports = InMemoryRepo;