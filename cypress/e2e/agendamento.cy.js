describe('Agendamento', () => {
  it('deve mostrar o campo de endereco quando leva e busca for Sim', () => {
    cy.visit('http://localhost:3000');

    cy.get('#usuario').type('estrela');
    cy.get('#senha').type('123456');
    cy.contains('button', 'Entrar na agenda').click();

    cy.get('#next-day').click();
    cy.get('[data-new]').first().click();
    cy.get('select[name="leva_busca"]').select('Sim');

    cy.get('#address-field').should('be.visible');
  });

  it('deve manter o campo de endereco escondido quando leva e busca for Nao', () => {
    cy.visit('http://localhost:3000');

    cy.get('#usuario').type('estrela');
    cy.get('#senha').type('123456');
    cy.contains('button', 'Entrar na agenda').click();

    cy.get('#next-day').click();
    cy.get('[data-new]').first().click();
    cy.get('select[name="leva_busca"]').select('Não');

    cy.get('#address-field').should('not.be.visible');
  });
});
