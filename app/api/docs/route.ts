import { NextResponse } from 'next/server';

export async function GET() {
  const swaggerSpec = {
    openapi: '3.0.0',
    info: {
      title: 'Stadium Booking API',
      version: '1.0.0',
      description: 'Next.js API for Stadium Booking App in Dushanbe',
    },
    servers: [
      {
        url: 'http://localhost:3000',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    paths: {
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user or owner',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { username: { type: 'string' }, password: { type: 'string' }, role: { type: 'string', description: '"USER" or "OWNER"' } } } } }
          },
          responses: { 201: { description: 'Created' } }
        }
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { username: { type: 'string' }, password: { type: 'string' } } } } }
          },
          responses: { 200: { description: 'Success' } }
        }
      },
      '/api/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Get current user',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Success' } }
        }
      },
      '/api/stadiums': {
        get: {
          tags: ['Stadiums'],
          summary: 'Get all stadiums',
          responses: { 200: { description: 'Success' } }
        },
        post: {
          tags: ['Stadiums'],
          summary: 'Create a stadium (OWNER only)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, length: { type: 'number' }, width: { type: 'number' }, price: { type: 'number' }, is_indoor: { type: 'boolean' }, booked_hours: { type: 'array', items: { type: 'string' } }, phone: { type: 'string' }, whatsapp: { type: 'string' }, address: { type: 'string' }, landmark: { type: 'string' } } } } }
          },
          responses: { 201: { description: 'Created' } }
        }
      },
      '/api/stadiums/my': {
        get: {
          tags: ['Stadiums'],
          summary: 'Get all stadiums owned by current user (OWNER only)',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Success' } }
        }
      },
      '/api/stadiums/{id}': {
        get: {
          tags: ['Stadiums'],
          summary: 'Get stadium by ID (Includes Reviews)',
          parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Success' } }
        },
        put: {
          tags: ['Stadiums'],
          summary: 'Update stadium (OWNER only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, price: { type: 'number' }, is_indoor: { type: 'boolean' }, booked_hours: { type: 'array', items: { type: 'string' } } } } } }
          },
          responses: { 200: { description: 'Updated' } }
        },
        delete: {
          tags: ['Stadiums'],
          summary: 'Delete stadium (OWNER only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Deleted' } }
        }
      },
      '/api/stadiums/{id}/reviews': {
        post: {
          tags: ['Reviews'],
          summary: 'Leave a review for a stadium (Must be logged in)',
          security: [{ bearerAuth: [] }],
          parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { text: { type: 'string' }, rating: { type: 'number', description: '1 to 5' } } } } }
          },
          responses: { 201: { description: 'Created' } }
        }
      },
      '/api/users': {
        get: {
          tags: ['Users'],
          summary: 'Get all users',
          responses: { 200: { description: 'Success' } }
        },
        post: {
          tags: ['Users'],
          summary: 'Create a new user',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { username: { type: 'string' }, password: { type: 'string' }, role: { type: 'string' } } } } }
          },
          responses: { 201: { description: 'Created' } }
        }
      },
      '/api/users/{id}': {
        get: {
          tags: ['Users'],
          summary: 'Get user by ID',
          parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Success' } }
        },
        put: {
          tags: ['Users'],
          summary: 'Update user',
          parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { username: { type: 'string' }, password: { type: 'string' }, role: { type: 'string' } } } } }
          },
          responses: { 200: { description: 'Updated' } }
        },
        delete: {
          tags: ['Users'],
          summary: 'Delete user',
          parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Deleted' } }
        }
      },
      '/api/bookings': {
        get: {
          tags: ['Bookings'],
          summary: 'Get my bookings (Must be logged in)',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Success' } }
        },
        post: {
          tags: ['Bookings'],
          summary: 'Book a stadium (Must be logged in)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { stadiumId: { type: 'string' }, date: { type: 'string', description: 'YYYY-MM-DD' }, timeSlots: { type: 'array', items: { type: 'string' }, description: 'e.g. ["16:00 - 17:00", "17:00 - 18:00"]' } } } } }
          },
          responses: { 201: { description: 'Booked' } }
        }
      },
      '/api/favorites': {
        get: {
          tags: ['Favorites'],
          summary: 'Get my favorite stadiums (Must be logged in)',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'List of favorites' } }
        },
        post: {
          tags: ['Favorites'],
          summary: 'Toggle favorite — add or remove (Must be logged in)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { stadiumId: { type: 'string', description: 'Stadium ID to toggle' } }, required: ['stadiumId'] } } }
          },
          responses: {
            200: { description: 'Toggled. Returns { favorited: true/false }' }
          }
        }
      }
    }
  };

  return NextResponse.json(swaggerSpec);
}
