/// <reference types="cypress" />

describe("Execution model demo", () => {
  it("uses Cypress command queue and retryable assertions", () => {
    cy.visit("/");

    cy.get('[data-testid="dashboard-title"]')
      .should("be.visible")
      .and("contain.text", "QA Automation Academy");

    cy.intercept("GET", "/api/health").as("health");
    cy.request("/api/health");
    cy.wait("@health").its("response.statusCode").should("eq", 200);
  });

  it("compares with Promise mental model", () => {
    const labels: string[] = [];

    labels.push("sync-start");
    cy.wrap(null).then(() => labels.push("cypress-then"));
    labels.push("sync-end");

    cy.then(() => {
      expect(labels).to.deep.equal(["sync-start", "sync-end", "cypress-then"]);
    });
  });
});
