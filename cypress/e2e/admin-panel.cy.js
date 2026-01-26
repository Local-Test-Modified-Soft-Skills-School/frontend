describe('Admin Panel Access', () => {
    beforeEach(() => {
        cy.visit('http://localhost:3000/login');

        cy.get('input[name="email"]').type('adminqa@gmail.com'); 
        cy.get('input[name="password"]').type('987654321');
        cy.get('button[type="submit"]').click();
    });

    it('Redirects to the Admin Panel when Admin Panel link is clicked', () => {
        cy.get('#navbarScrollingDropdown').click();
        cy.wait(1000); 

        cy.get('#adminpanel').click();
        cy.wait(1000); 

        cy.get('.navitm').eq(1).click(); 
        cy.wait(2000); 

        cy.get('#add_characteristic').click();
        cy.wait(2000);

        cy.get('input[name="characteristic_input"]').type('Criticald');
        cy.wait(1000);
        
        cy.url().should('include', '/adminpanel');
    });

    it('Redirects to the Admin Panel when Admin Panel link is clicked', () => {
        cy.get('#navbarScrollingDropdown').click();

        cy.get('#constructor').click();

        cy.url().should('include', '/test_constructor');
    });
});
