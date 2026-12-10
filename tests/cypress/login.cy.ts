describe('Форма входа', () => {
  it('T01: успешный вход', () => {
    cy.visit('/');
    cy.get('[data-testid="email"]').type('qa@example.test');
    cy.get('[data-testid="password"]').type('Demo123!');
    cy.get('[data-testid="submit"]').click();

    cy.get('[data-testid="status"]').should('be.visible').and('have.text', 'Добро пожаловать, QA!');
    cy.get('[data-testid="error"]').should('not.be.visible');
  });

  it('T02: неверный пароль', () => {
    cy.visit('/');
    cy.get('[data-testid="email"]').type('qa@example.test');
    cy.get('[data-testid="password"]').type('wrong-password');
    cy.get('[data-testid="submit"]').click();

    cy.get('[data-testid="error"]').should('be.visible').and('have.text', 'Неверный email или пароль.');
    cy.get('[data-testid="status"]').should('not.be.visible');
  });

  it('T03: вход с задержкой', () => {
    cy.visit('/?delay=1500');
    cy.get('[data-testid="email"]').type('qa@example.test');
    cy.get('[data-testid="password"]').type('Demo123!');
    cy.get('[data-testid="submit"]').click();

    cy.get('[data-testid="submit"]').should('be.disabled');
    cy.get('[data-testid="status"]').should('be.visible').and('have.text', 'Проверяем данные…');
    cy.get('[data-testid="status"]').should('have.text', 'Добро пожаловать, QA!');
    cy.get('[data-testid="submit"]').should('be.enabled');
    cy.get('[data-testid="error"]').should('not.be.visible');
  });
});
