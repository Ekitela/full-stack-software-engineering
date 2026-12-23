import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import request from 'supertest';

import { AppModule } from './../src/app.module.js';
import {
  Community,
} from './../src/core/communities/schemas/community.schema.js';
import {
  Membership,
} from './../src/core/communities/schemas/membership.schema.js';
import {
  User,
} from './../src/core/users/schemas/user.schema.js';

describe('Week 2 API (e2e)', () => {
  let app: INestApplication;
  let communityModel: Model<Community>;
  let membershipModel: Model<Membership>;
  let userModel: Model<User>;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api');

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    communityModel = moduleFixture.get<Model<Community>>(
      getModelToken(Community.name),
    );

    membershipModel = moduleFixture.get<Model<Membership>>(
      getModelToken(Membership.name),
    );

    userModel = moduleFixture.get<Model<User>>(
      getModelToken(User.name),
    );

    await app.init();
  });

  beforeEach(async () => {
    await membershipModel.deleteMany({});
    await communityModel.deleteMany({});
    await userModel.deleteMany({});

    const response = await request(app.getHttpServer())
      .post('/api/users')
      .send({
        name: 'E2E Test User',
        email: `e2e-${Date.now()}-${Math.random()}@example.com`,
        profile: {
          location: 'Kakuma',
        },
        skills: [
          {
            name: 'Software Development',
          },
        ],
      })
      .expect(201);

    userId = response.body._id ?? response.body.id;

    expect(userId).toBeDefined();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET returns all communities', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/communities')
      .expect(200);

    expect(response.body).toEqual([]);
  });

  it('POST creates a community and assigns its creator as admin', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Kakuma Tech Community',
        description: 'Technology learning in Kakuma',
        type: 'Technology',
        userId,
      })
      .expect(201);

    const communityId = response.body._id ?? response.body.id;

    expect(communityId).toBeDefined();
    expect(response.body.name).toBe('Kakuma Tech Community');

    const creatorMembership = await membershipModel.findOne({
      userId,
      communityId,
    });

    expect(creatorMembership).toBeDefined();
    expect(creatorMembership?.role).toBe('admin');
  });

  it('GET searches communities by name', async () => {
    await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Kakuma Tech Community',
        description: 'Technology learning',
        type: 'Technology',
        userId,
      })
      .expect(201);

    const secondUserResponse = await request(app.getHttpServer())
      .post('/api/users')
      .send({
        name: 'Second E2E User',
        email: `second-${Date.now()}@example.com`,
      })
      .expect(201);

    const secondUserId =
      secondUserResponse.body._id ?? secondUserResponse.body.id;

    await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Nairobi Business Community',
        description: 'Business networking',
        type: 'Business',
        userId: secondUserId,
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
        name: 'Kakuma Health Community',
        description: 'Health professionals',
        type: 'Professional',
        userId,
      })
      .expect(201);

    const communityId = created.body._id ?? created.body.id;

    const response = await request(app.getHttpServer())
      .get(`/api/communities/${communityId}`)
      .expect(200);

    expect(response.body.id ?? response.body._id).toBe(communityId);
  });

  it('GET rejects an invalid community ObjectId with 400', async () => {
    await request(app.getHttpServer())
      .get('/api/communities/invalid-id')
      .expect(400);
  });

  it('POST rejects a duplicate community slug with 409', async () => {
    const community = {
      name: 'Kakuma Tech Community',
      description: 'Technology learning',
      type: 'Technology',
      userId,
    };

    await request(app.getHttpServer())
      .post('/api/communities')
      .send(community)
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/communities')
      .send(community)
      .expect(409);
  });

  it('POST allows another user to join a community', async () => {
    const communityResponse = await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Kakuma Health Community',
        description: 'Health professionals',
        type: 'Professional',
        userId,
      })
      .expect(201);

    const communityId =
      communityResponse.body._id ?? communityResponse.body.id;

    const memberResponse = await request(app.getHttpServer())
      .post('/api/users')
      .send({
        name: 'Second Test User',
        email: `member-${Date.now()}@example.com`,
      })
      .expect(201);

    const memberId =
      memberResponse.body._id ?? memberResponse.body.id;

    await request(app.getHttpServer())
      .post(`/api/communities/${communityId}/members`)
      .send({
        userId: memberId,
      })
      .expect(201);
  });

  it('POST rejects duplicate community membership with 409', async () => {
    const communityResponse = await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Kakuma Education Community',
        description: 'Education professionals',
        type: 'Professional',
        userId,
      })
      .expect(201);

    const communityId =
      communityResponse.body._id ?? communityResponse.body.id;

    const memberResponse = await request(app.getHttpServer())
      .post('/api/users')
      .send({
        name: 'Another Test User',
        email: `another-member-${Date.now()}@example.com`,
      })
      .expect(201);

    const memberId =
      memberResponse.body._id ?? memberResponse.body.id;

    const membershipUrl =
      `/api/communities/${communityId}/members`;

    await request(app.getHttpServer())
      .post(membershipUrl)
      .send({ userId: memberId })
      .expect(201);

    await request(app.getHttpServer())
      .post(membershipUrl)
      .send({ userId: memberId })
      .expect(409);
  });

  it('POST rejects a nonexistent user joining a community with 404', async () => {
    const communityResponse = await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Kakuma Business Community',
        description: 'Business professionals',
        type: 'Business',
        userId,
      })
      .expect(201);

    const communityId =
      communityResponse.body._id ?? communityResponse.body.id;

    await request(app.getHttpServer())
      .post(`/api/communities/${communityId}/members`)
      .send({
        userId: '507f1f77bcf86cd799439011',
      })
      .expect(404);
  });
});
