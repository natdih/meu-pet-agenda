describe('Login', () => {
  it('Login com dados validos deve permitir entrada no sistema', () => {
    cy.visit('http://localhost:3000');

    cy.get('#usuario').type('estrela');
    cy.get('#senha').type('123456');
    cy.contains('button', 'Entrar na agenda').click();

    cy.contains('Agenda de atendimentos').should('be.visible');
  });

  it('Login com dados invalidos deve apresentar mensagem de erro', () => {
    cy.visit('http://localhost:3000');

    cy.get('#usuario').type('lua');
    cy.get('#senha').type('1234');
    cy.contains('button', 'Entrar na agenda').click();

    cy.contains('Usuário ou senha incorretos.').should('be.visible');
  });
});
