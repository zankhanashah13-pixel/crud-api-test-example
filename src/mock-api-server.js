// Since the API to test is not available, this file creates a mock API that
// provides CRUD operation for testing purposes. The path of the API matches
// spec that should make it easy to have the tests point to real API. 

const express = require('express');
const inMemoryRepo = require('./inmemory-repo');

function createMockApiServerApp() {
    const repo = new inMemoryRepo();
    const app = express();
    app.use(express.json());

    // GET https://example.com/api/skus
    app.get('/api/skus', (req, res) => {
        try {
            return res.status(200).json(repo.getAll());
        }
        catch {
            return res.status(500).json({ error: 'Server Error' });;
        }
    });

    // GET https://example.com/api/skus/:id
    app.get('/api/skus/:id', (req, res) => {
        const itemId = req.params.id;
        try {
            return res.status(200).json(repo.getById(itemId));
        }
        catch (e) {
            if (repo.isItemNotFoundError(e))
                return res.status(404).json({ error: 'No item found for specified ID' });;
            return res.status(500).json({ error: 'Server Error' });;
        }
    });

    // POST https://example.com/api/skus
    app.post('/api/skus', (req, res) => {
        // keeping it simple but evaluate if its getting too long and needs to be modularized
        try {
            const { id, sku, description, price } = req.body || {};

            // validate entered data; extract this if this validation needs to be reused or generalized
            let sanitizedId = null, sanitizedSku = null, sanitizedDescription = null, sanitizedPrice = null;        
            if (id && typeof id === 'string') sanitizedId = id.trim();
            if (sku && typeof sku === 'string') sanitizedSku = sku.trim();
            if (description && typeof description === 'string') sanitizedDescription = description.trim();
            if (price && !isNaN(parseFloat(price))) sanitizedPrice = parseFloat(price).toFixed(2);

            if (id && (!sanitizedId || sanitizedId.length <= 0 || sanitizedId.length > 36))
                return res.status(400).json({ error: 'ID is invalid.' });
            if (!sanitizedSku || sanitizedSku.length <= 0 || sanitizedSku.length > 20)
                return res.status(400).json({ error: 'SKU is invalid. It must be a string with length of 1-20 characters' });
            if (!sanitizedDescription || sanitizedDescription.length <= 0 || sanitizedDescription.length > 100)
                return res.status(400).json({ error: 'Description is invalid. It must be a string with length of 1-100 characters' });
            if (!sanitizedPrice || sanitizedPrice < 0 || sanitizedPrice > 99999)
                return res.status(400).json({ error: 'Price is invalid. It must be a decimal number equal or greater than zero but less than $100,000' });
            
            const item = {
                sku: sanitizedSku,
                description: sanitizedDescription,
                price: sanitizedPrice
            };

            if (!id){    // if id was provided attempt insert
                if (getItemWithSkuOrNull(item.sku))
                    return res.status(400).json({ error: 'An item with same SKU already exists' });

                const newItemId = repo.addNew(item);
                return res.status(201).json({ id: newItemId});
            }
            else {      // else attempt update
                const exisitingItemWithSameSku = getItemWithSkuOrNull(item.sku);
                if (exisitingItemWithSameSku && exisitingItemWithSameSku.id !== item.id)
                    return res.status(400).json({ error: 'An item with same SKU already exists' });

                item.id = sanitizedId;
                repo.update(item);
                return res.status(200).end();
            }
        }
        catch (e) {
            if (repo.isItemNotFoundError(e))
                return res.status(404).json({ error: 'No item found for specified ID' });;
            return res.status(500).json({ error: 'Server Error' });;
        }
    });
    
    // PUT https://example.com/api/skus - not currently supported per requirement
    app.put('/api/skus', (req, res) => {
        return res.status(501).json({ error: 'PUT is not supported. Use POST operation to insert or update items' });;
    });

    // DELETE https://example.com/api/skus/:id
    app.delete('/api/skus/:id', (req, res) => {
        const itemId = req.params.id;
        try {
            repo.delete(itemId);
            res.status(204).end();
        }
        catch (e) {
            if (repo.isItemNotFoundError(e))
                return res.status(404).json({ error: 'No item found for specified ID' });;
            return res.status(500).json({ error: 'Server Error' });;
        }
    });

    const getItemWithSkuOrNull = (sku) => {
        try {
            return repo.getByProp('sku', sku);
        } catch (e) {
            if (repo.isItemNotFoundError(e))
                return null;
            throw e;
        }
    }

    return app;
}

module.exports = { createMockApiServerApp };