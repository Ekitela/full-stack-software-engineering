import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';

describe('Communities API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET all communities', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/communities')
      .expect(200);

    expect(response.body).toEqual([]);
  });

  it('POST creates a community', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Kakuma Tech Community',
        description: 'Technology learning in Kakuma',
        type: 'Technology',
      })
      .expect(201);

    expect(response.body.id).toBeDefined();
    expect(response.body.name).toBe('Kakuma Tech Community');
    expect(response.body.type).toBe('Technology');
    expect(response.body.createdAt).toBeDefined();
  });

  it('GET searches communities by name', async () => {
    await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Kakuma Tech Community',
        description: 'Technology learning',
        type: 'Technology',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Nairobi Business Community',
        description: 'Business networking',
        type: 'Business',
      })
      .expect(201);

    const response = await request(app.getHttpServer())
      .get('/api/communities?search=Kakuma')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe('Kakuma Tech Community');
  });

  it('GET retrieves a community by ID', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Kakuma Tech Community',
        description: 'Technology learning',
        type: 'Technology',
      })
      .expect(201);

    const response = await request(app.getHttpServer())
      .get(`/api/communities/${created.body.id}`)
      .expect(200);

    expect(response.body.id).toBe(created.body.id);
  });

  it('GET returns 404 for an unknown community ID', async () => {
    await request(app.getHttpServer())
      .get('/api/communities/invalid-id')
      .expect(404);
  });
});
