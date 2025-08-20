// Runs the basic CRUD tests on the API
const req = require('supertest');
const { createMockApiServerApp } = require('../src/mock-api-server');

describe('SKU API - Basic CRUD Tests', () => {
    let app = createMockApiServerApp();         // replace with actual API when available
    const uuidV4Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    const testItems = [
        { sku: 'berliner', description: 'Jelly Donut', price: "2.99" },
        { sku: 'baklava', description: 'Baklava with nuts', price: "4.99" },
        { sku: 'cannoli', description: 'Cannoli with ricotta cream', price: "3.50" }
    ];

    test('GET /api/skus -- initial data', async () => {
        // TODO: when actual API is available, it should check this method
        // returns initial seeded data
        const res = await req(app).get('/api/skus');
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    test('POST /api/skus -> create first sku', async () => {
        const res = await req(app).post('/api/skus').send(testItems[0]);
        expect(res.status).toBe(201);
        expect(res.body.id).toMatch(uuidV4Regex);
    });

    test('GET /api/skus -> get skus when single one exists', async () => {
        const res = await req(app).get('/api/skus');
        expect(res.status).toBe(200);
        expect(res.body.length).toEqual(1);
        expect(res.body).toEqual(
            expect.arrayContaining([expect.objectContaining(testItems[0])])
        );
    });

    test('POST /api/skus -> create two more skus', async () => {
        let res = await req(app).post('/api/skus').send(testItems[1]);
        expect(res.status).toBe(201);
        expect(res.body.id).toMatch(uuidV4Regex);

        res = await req(app).post('/api/skus').send(testItems[2]);
        expect(res.status).toBe(201);
        expect(res.body.id).toMatch(uuidV4Regex);

    });

    test('GET /api/skus -> get skus when multiple ones exists', async () => {
        const res = await req(app).get('/api/skus');
        expect(res.status).toBe(200);
        expect(res.body.length).toEqual(3);
        expect(res.body).toEqual(
            expect.arrayContaining([
                expect.objectContaining(testItems[0]),
                expect.objectContaining(testItems[1]),
                expect.objectContaining(testItems[2])
            ])
        );
    });

    test('GET /api/skus/[sku id] -> get individual skus', async () => {
        const getListResp = await req(app).get('/api/skus');
        expect(getListResp.status).toBe(200);
        expect(getListResp.body.length).toEqual(3);

        let getItemRes = await req(app).get(`/api/skus/${getListResp.body[0].id}`);
        expect(getItemRes.status).toBe(200);
        expect(getItemRes.body).toEqual(getListResp.body[0]);

        getItemRes = await req(app).get(`/api/skus/${getListResp.body[1].id}`);
        expect(getItemRes.status).toBe(200);
        expect(getItemRes.body).toEqual(getListResp.body[1]);

        getItemRes = await req(app).get(`/api/skus/${getListResp.body[2].id}`);
        expect(getItemRes.status).toBe(200);
        expect(getItemRes.body).toEqual(getListResp.body[2]);
    });

    
    test('DELETE /api/skus/[sku id] -> delete one sku', async () => {
        let getListResp = await req(app).get('/api/skus');
        expect(getListResp.status).toBe(200);
        expect(getListResp.body.length).toEqual(3);
        const beforeItems = getListResp.body;

        const deleteResp = await req(app).delete(`/api/skus/${beforeItems[1].id}`);
        expect(deleteResp.status).toBe(204);

        getListResp = await req(app).get('/api/skus');
        expect(getListResp.status).toBe(200);
        expect(getListResp.body.length).toEqual(2);
        const afterItems = getListResp.body;

        expect(afterItems).toEqual(
            expect.arrayContaining([
                expect.objectContaining(testItems[0]),
                expect.objectContaining(testItems[2])
            ])
        );
    });

    test('POST /api/skus/ -> update one sku', async () => {
        let getListResp = await req(app).get('/api/skus');
        expect(getListResp.status).toBe(200);
        expect(getListResp.body.length).toEqual(2);

        const updateItem = getListResp.body[0];
        const nonUpdateItem = getListResp.body[1];

        updateItem.description = "Cheese Custard Cake";
        updateItem.sku = "Cheese";
        updateItem.price = "9.99";

        const updateItemRes = await req(app).post('/api/skus').send(updateItem);
        expect(updateItemRes.status).toBe(200);

        getListResp = await req(app).get('/api/skus');
        expect(getListResp.status).toBe(200);
        expect(getListResp.body.length).toEqual(2);

        expect(getListResp.body).toEqual(
            expect.arrayContaining([
                expect.objectContaining(updateItem),
                expect.objectContaining(nonUpdateItem)
            ])
        );
    });

    test('POST /api/skus -> create sku with empty sku', async () => {
        const item = { sku: '', description: 'Apple Pie', price: "20.99" };
        const res = await req(app).post('/api/skus').send(item);
        expect(res.status).toBe(400);
    });

    test('POST /api/skus -> create sku with too long sku', async () => {
        const item = { sku: 'applepieapplepieapplepieapplepieapplepie', description: 'Apple Pie', price: "20.99" };
        const res = await req(app).post('/api/skus').send(item);
        expect(res.status).toBe(400);
    });

    test('POST /api/skus -> create sku with empty description', async () => {
        const item = { sku: 'applepie', description: '', price: "20.99" };
        const res = await req(app).post('/api/skus').send(item);
        expect(res.status).toBe(400);
    });

    test('POST /api/skus -> create sku with too long description', async () => {
        const item = { sku: 'appliepie', description: 'Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie Apple Pie ', price: "20.99" };
        const res = await req(app).post('/api/skus').send(item);
        expect(res.status).toBe(400);
    });

    test('POST /api/skus -> create sku with no price', async () => {
        const item = { sku: 'applepie', description: 'Apple Pie', price: "" };
        const res = await req(app).post('/api/skus').send(item);
        expect(res.status).toBe(400);
    });

    test('POST /api/skus -> create sku with negative price', async () => {
        const item = { sku: 'applepie', description: 'Apple Pie', price: "-1.00" };
        const res = await req(app).post('/api/skus').send(item);
        expect(res.status).toBe(400);
    });

    test('POST /api/skus -> create sku with non-numeric price', async () => {
        const item = { sku: 'applepie', description: 'Apple Pie', price: "TWENTY" };
        const res = await req(app).post('/api/skus').send(item);
        expect(res.status).toBe(400);
    });

    test('POST /api/skus -> create sku with too high price', async () => {
        const item = { sku: 'applepie', description: 'Apple Pie', price: "100000.00" };
        const res = await req(app).post('/api/skus').send(item);
        expect(res.status).toBe(400);
    });

    test('POST /api/skus -> create sku with spaces in sku and description', async () => {
        const item = { sku: '  applepie  ', description: '  Apple Pie', price: "20.99" };
        let res = await req(app).post('/api/skus').send(item);
        expect(res.status).toBe(201);
        
        const newItemId = res.body.id;
        res = await req(app).get(`/api/skus/${newItemId}`);
        expect(res.status).toBe(200);
        expect(res.body.sku).toEqual(item.sku.trim());
        expect(res.body.description).toEqual(item.description.trim());
    });

    test('POST /api/skus -> create duplicate sku', async () => {
        const item = { sku: 'pumpkinpie', description: 'Pumpkin Pie', price: "20.99" };
        let res = await req(app).post('/api/skus').send(item);
        expect(res.status).toBe(201);
        
        res = await req(app).post('/api/skus').send(item);
        expect(res.status).toBe(400);
    });

    test('POST /api/skus -> change sku on existing item to duplicate', async () => {
        // create two items and then try to change the sku of second one to first that
        // would create a duplicate and validate it fails
        let item = { sku: 'strudel', description: 'Strudel', price: "3.99" };
        let createResp = await req(app).post('/api/skus').send(item);
        expect(createResp.status).toBe(201);

        item = { sku: 'eclairs', description: 'Eclairs', price: "2.99" };
        createResp = await req(app).post('/api/skus').send(item);
        expect(createResp.status).toBe(201);

        const getAllItemRes = await req(app).get('/api/skus');
        expect(getAllItemRes.status).toBe(200);
        expect(getAllItemRes.body.length).toBeGreaterThan(1);

        const firstItem = getAllItemRes.body[0];
        const secondItem = getAllItemRes.body[1];
        
        //try updating first item's sku to that of second item to create duplicate
        firstItem.sku = secondItem.sku;
        let updateResp = await req(app).post('/api/skus').send(firstItem);
        expect(updateResp.status).toBe(400);
    });

});
