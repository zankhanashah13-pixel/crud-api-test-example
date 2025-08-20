const crypto = require('crypto');

class InMemoryRepo {
    itemNotFoundErrorMessage = "The specified item could not be found";

    constructor() {
        this.items = [];
    }
    
    addNew(item) {
        const newItemID = crypto.randomUUID();
        const newItem = { id: newItemID, ...item };
        this.items.push(newItem);
        return newItemID;
    }
    
    getById(id) {
        const index = this.items.findIndex(item => item.id === id);
        if (index === -1)
            throw itemNotFoundErrorMessage;

        return this.items[index];
    }
    
    getAll() {
        return this.items;
    }

    update(item) {
        const index = this.items.findIndex(i => i.id === item.id);
        if (index === -1)
            throw itemNotFoundErrorMessage;
    
        this.items[index] = item;
    }
    
    delete(id) {
        const index = this.items.findIndex(i => i.id === id);
        if (index === -1)
            throw itemNotFoundErrorMessage;
        this.items.splice(index, 1);
    }

    isItemNotFoundError(errorMessage){
        return errorMessage == itemNotFoundErrorMessage;
    }
}

module.exports = InMemoryRepo;