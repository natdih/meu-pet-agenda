const HORARIOS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
const STATUS_VALIDOS = ['Agendado', 'Em atendimento', 'Finalizado', 'Cancelado'];

const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'MeuPet Agenda API',
    version: '1.0.0',
    description: 'API para gestao de login, sessao e agendamentos do Pet Shop Estrela.'
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Servidor local'
    }
  ],
  tags: [
    { name: 'Autenticacao', description: 'Login, logout e verificacao de sessao' },
    { name: 'Agendamentos', description: 'Consulta e manutencao dos agendamentos' }
  ],
  components: {
    securitySchemes: {
      sessionCookie: {
        type: 'apiKey',
        in: 'cookie',
        name: 'connect.sid'
      }
    },
    schemas: {
      MessageResponse: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Operacao realizada com sucesso.' }
        }
      },
      SessionResponse: {
        type: 'object',
        properties: {
          loggedIn: { type: 'boolean', example: true }
        }
      },
      LoginRequest: {
        type: 'object',
        required: ['usuario', 'senha'],
        properties: {
          usuario: { type: 'string', example: 'estrela' },
          senha: { type: 'string', example: '123456' }
        }
      },
      AppointmentInput: {
        type: 'object',
        required: ['tutor', 'telefone', 'pet', 'especie', 'porte', 'servico', 'data', 'hora', 'leva_busca', 'status'],
        properties: {
          tutor: { type: 'string', example: 'Maria Silva' },
          telefone: { type: 'string', example: '(11) 99999-9999' },
          pet: { type: 'string', example: 'Luna' },
          especie: { type: 'string', example: 'Cachorro' },
          porte: { type: 'string', example: 'Medio' },
          servico: { type: 'string', example: 'Banho e tosa' },
          data: { type: 'string', format: 'date', example: '2026-08-20' },
          hora: { type: 'string', enum: HORARIOS, example: '09:00' },
          leva_busca: { type: 'string', enum: ['Sim', 'Nao'], example: 'Sim' },
          endereco: { type: 'string', example: 'Rua das Flores, 123' },
          observacoes: { type: 'string', example: 'Pet sensivel a barulho.' },
          status: { type: 'string', enum: STATUS_VALIDOS, example: 'Agendado' }
        }
      },
      Appointment: {
        allOf: [
          {
            type: 'object',
            properties: {
              id: { type: 'integer', example: 1 }
            }
          },
          { $ref: '#/components/schemas/AppointmentInput' }
        ]
      },
      CreateAppointmentResponse: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 }
        }
      }
    }
  },
  paths: {
    '/api/login': {
      post: {
        tags: ['Autenticacao'],
        summary: 'Realiza login',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' }
            }
          }
        },
        responses: {
          200: {
            description: 'Login realizado com sucesso',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          401: {
            description: 'Credenciais invalidas',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          }
        }
      }
    },
    '/api/logout': {
      post: {
        tags: ['Autenticacao'],
        summary: 'Encerra a sessao atual',
        responses: {
          200: {
            description: 'Sessao encerrada',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          }
        }
      }
    },
    '/api/session': {
      get: {
        tags: ['Autenticacao'],
        summary: 'Verifica se existe sessao autenticada',
        responses: {
          200: {
            description: 'Estado da sessao',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/SessionResponse' } } }
          }
        }
      }
    },
    '/api/agendamentos': {
      get: {
        tags: ['Agendamentos'],
        summary: 'Lista agendamentos',
        security: [{ sessionCookie: [] }],
        parameters: [
          {
            name: 'data',
            in: 'query',
            required: false,
            schema: { type: 'string', format: 'date' },
            description: 'Filtra por data do agendamento'
          },
          {
            name: 'busca',
            in: 'query',
            required: false,
            schema: { type: 'string' },
            description: 'Busca por nome do tutor ou do pet'
          }
        ],
        responses: {
          200: {
            description: 'Lista de agendamentos',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Appointment' }
                }
              }
            }
          },
          401: {
            description: 'Sessao expirada ou ausente',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          500: {
            description: 'Erro ao consultar agendamentos',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          }
        }
      },
      post: {
        tags: ['Agendamentos'],
        summary: 'Cria um agendamento',
        security: [{ sessionCookie: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/AppointmentInput' }
            }
          }
        },
        responses: {
          201: {
            description: 'Agendamento criado',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateAppointmentResponse' } } }
          },
          400: {
            description: 'Dados invalidos',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          401: {
            description: 'Sessao expirada ou ausente',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          409: {
            description: 'Data e horario ja possuem agendamento',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          500: {
            description: 'Erro ao salvar agendamento',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          }
        }
      }
    },
    '/api/agendamentos/{id}': {
      put: {
        tags: ['Agendamentos'],
        summary: 'Atualiza um agendamento',
        security: [{ sessionCookie: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
            description: 'ID do agendamento'
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/AppointmentInput' }
            }
          }
        },
        responses: {
          200: {
            description: 'Agendamento atualizado',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          400: {
            description: 'Dados invalidos',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          401: {
            description: 'Sessao expirada ou ausente',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          404: {
            description: 'Agendamento nao encontrado',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          409: {
            description: 'Data e horario ja possuem agendamento',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          500: {
            description: 'Erro ao atualizar agendamento',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          }
        }
      },
      delete: {
        tags: ['Agendamentos'],
        summary: 'Exclui um agendamento',
        security: [{ sessionCookie: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
            description: 'ID do agendamento'
          }
        ],
        responses: {
          200: {
            description: 'Agendamento excluido',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          401: {
            description: 'Sessao expirada ou ausente',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          404: {
            description: 'Agendamento nao encontrado',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          },
          500: {
            description: 'Erro ao excluir agendamento',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
          }
        }
      }
    }
  }
};

module.exports = swaggerDocument;
