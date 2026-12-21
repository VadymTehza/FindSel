import { EditListingDialog, PromoDialog } from './ListingDialogs.jsx';

const listing = { title: 'Ноутбук', price: 300, city: 'Київ', description: 'Опис' };
const input = (label, tag = 'input') => cy.contains('label', label).find(tag);

describe('PromoDialog', () => {
  it('показує оголошення й тарифи', () => {
    cy.mount(<PromoDialog listing={listing} onClose={() => {}} onConfirm={() => {}} />);
    cy.contains('h2', 'Рекламувати оголошення');
    cy.contains('Ноутбук · 300грн');
    cy.get('input[type=radio]').should('have.length', 3);
    cy.contains('Топ на 3 дні');
    cy.contains('Топ на 7 днів');
    cy.contains('Виділення кольором');
  });

  it('за замовчуванням обрано перший тариф', () => {
    cy.mount(<PromoDialog listing={listing} onClose={() => {}} onConfirm={() => {}} />);
    cy.get('input[type=radio]').eq(0).should('be.checked');
    cy.contains('button', 'Рекламувати за 99грн');
  });

  it('змінює ціну на кнопці після вибору тарифу', () => {
    cy.mount(<PromoDialog listing={listing} onClose={() => {}} onConfirm={() => {}} />);
    cy.contains('label', 'Топ на 7 днів').click();
    cy.contains('button', 'Рекламувати за 179грн');
  });

  it('підтверджує вибраний тариф', () => {
    const onConfirm = cy.stub().as('onConfirm');
    cy.mount(<PromoDialog listing={listing} onClose={() => {}} onConfirm={onConfirm} />);
    cy.contains('label', 'Топ на 7 днів').click();
    cy.contains('button', 'Рекламувати за 179грн').click();
    cy.get('@onConfirm').should('have.been.calledWithMatch', { id: 'top7', days: 7, price: 179 });
  });

  it('закривається кнопкою «Скасувати»', () => {
    const onClose = cy.stub().as('onClose');
    cy.mount(<PromoDialog listing={listing} onClose={onClose} onConfirm={() => {}} />);
    cy.contains('button', 'Скасувати').click();
    cy.get('@onClose').should('have.been.calledOnce');
  });
});

describe('EditListingDialog', () => {
  it('показує поточні значення', () => {
    cy.mount(<EditListingDialog listing={listing} onClose={() => {}} onSave={() => {}} />);
    cy.contains('h2', 'Редагувати оголошення');
    input('Назва').should('have.value', 'Ноутбук');
    input('Ціна, грн').should('have.value', '300');
    input('Місто').should('have.value', 'Київ');
    input('Опис', 'textarea').should('have.value', 'Опис');
  });

  it('перевіряє назву, ціну й місто', () => {
    const onSave = cy.stub().as('onSave');
    cy.mount(<EditListingDialog listing={listing} onClose={() => {}} onSave={onSave} />);
    input('Назва').clear().type('ab');
    input('Ціна, грн').clear().type('0');
    input('Місто').clear();
    cy.contains('button', 'Зберегти зміни').click();
    cy.contains('Назва має містити щонайменше 3 символи');
    cy.contains('Вкажіть ціну більше нуля');
    cy.contains('Вкажіть місто');
    cy.get('@onSave').should('not.have.been.called');
  });

  it('зберігає змінені дані', () => {
    const onSave = cy.stub().as('onSave');
    cy.mount(<EditListingDialog listing={listing} onClose={() => {}} onSave={onSave} />);
    input('Назва').clear().type(' Новий ноутбук ');
    input('Ціна, грн').clear().type('450');
    cy.contains('button', 'Зберегти зміни').click();
    cy.get('@onSave').should('have.been.calledWith', { title: 'Новий ноутбук', price: 450, city: 'Київ', description: 'Опис' });
  });

  it('закривається кнопкою «Скасувати»', () => {
    const onClose = cy.stub().as('onClose');
    cy.mount(<EditListingDialog listing={listing} onClose={onClose} onSave={() => {}} />);
    cy.contains('button', 'Скасувати').click();
    cy.get('@onClose').should('have.been.calledOnce');
  });
});
