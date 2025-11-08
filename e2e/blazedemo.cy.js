describe('Flight Search and Selection', () => {
  it('Search Flights', () => {
    cy.visit('/');

    cy.get('select[name="fromPort"]').select('Boston');
    cy.get('select[name="toPort"]').select('London');

    cy.contains('Find Flights').click();

    cy.url().should('include', 'reserve.php');
    cy.get('table.table').should('be.visible');
  });
  it('Select a Flight', () => {
    cy.visit('/reserve.php');

    cy.get('table.table tbody tr').first().find('input[type="submit"]').click();

    cy.url().should('include', '/purchase.php');
    cy.get('h2').should('contain', 'Your flight from');
    cy.get('p').should('contain.text', 'Airline');
  });

  it('Search and select flight using custom command', () => {
    cy.searchFlights('Boston', 'London');
    cy.get('table.table tbody tr').first().find('input[type="submit"]').click();
    cy.url().should('include', '/purchase.php');

});
});

describe('Booking and Confirmation', () => {
  it('Successful Booking', () => {
    cy.visit('/purchase.php');

    cy.get('input#inputName').type('Alex Roul');
    cy.get('input#address').type('123 Main St');
    cy.get('input#city').type('Boston');
    cy.get('input#state').type('MA');
    cy.get('input#zipCode').type('12345');
    cy.get('select#cardType').select('Visa');
    cy.get('input#creditCardNumber').type('4111111111111111');
    cy.get('input#creditCardMonth').clear().type('12');
    cy.get('input#creditCardYear').clear().type('2025');
    cy.get('input#nameOnCard').type('Alex Roul');
    cy.get('input[type= "Submit"]').click();


    cy.url().should('include', '/confirmation.php');
    cy.contains('Thank you for your purchase today!').should('be.visible');
    cy.get('td').contains('Id').should('be.visible');
  });
  it('Invalid Booking Attempt', () => {
    cy.visit('/purchase.php');
    cy.get('input[type= "Submit"]').click();
    cy.url().should('include', '/purchase.php');
  });
});

describe('API Monitoring and Mocking', () => {
  it('Intercept and Mock Search Request', () => {
    cy.visit('/');
    cy.intercept('POST', '/reserve.php', {
      body: '<html><body><h3>Flights from Boston to London</h3><table class="table"><tr><td>Fake Airline</td><td>$123</td><td><input type = "submit" value="Choose This Flight"></td></tr></table></body></html>'}).as('mockedSearch');
      cy.get('select[name="fromPort"]').select('Boston');
      cy.get('select[name="toPort"]').select('London');

      cy.contains('Find Flights').click();

      cy.wait('@mockedFlight');
      cy.contains('Fake Airline').should('be.visible');
  });

  it('Validate Network Request Details', () => {
    cy.visit('/');
    cy.intercept('POST', '/reserve.php').as('flightSearch');
    cy.get('select[name="fromPort"]').select('Boston');
    cy.get('select[name="toPort"]').select('London');
    cy.contains('Find Flights').click();

    cy.wait('@realRequest').then((interception) => {
      expect(interception.request.body).to.include('fromPort=Boston');
      expect(interception.request.body).to.include('toPort=London');
    });
  });
});
