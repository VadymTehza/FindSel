import { Route, Routes } from 'react-router-dom';
import RequireAuth from '../components/RequireAuth.jsx';
import FavoritesList from '../components/FavoritesList.jsx';
import Settings from '../components/Settings.jsx';
import { buyer, productRec, seller } from '../../cypress/support/data.js';
import { stubList } from '../../cypress/support/api.js';
import Profile from './Profile.jsx';
import ProfileMain from './ProfileMain.jsx';
import ProfileRedirect from './ProfileRedirect.jsx';
import ProfileSection from './ProfileSection.jsx';

const routes = (
  <Routes>
    <Route path="/profile" element={<RequireAuth><ProfileRedirect /></RequireAuth>} />
    <Route path="/profile/:role" element={<RequireAuth><Profile /></RequireAuth>}>
      <Route index element={<ProfileMain />} />
      <Route path="favorites" element={<FavoritesList />} />
      <Route path="settings" element={<Settings />} />
      <Route path=":section" element={<ProfileSection />} />
    </Route>
    <Route path="/login" element={<p>Сторінка входу</p>} />
  </Routes>
);

const open = (route, user) => {
  stubList('product', [productRec(1, { title: 'Ноутбук Asus' })]);
  stubList('order', []);
  cy.mountApp(routes, { route, user });
};
const where = () => cy.get('[data-cy=location]');

describe('Profile (кабінет)', () => {
  it('/profile перенаправляє на кабінет за роллю', () => {
    open('/profile', seller);
    where().should('have.text', '/profile/seller');
    cy.contains('h1', 'Мої оголошення');
  });

  it('показує ім’я, роль і меню продавця', () => {
    open('/profile/seller', seller);
    cy.contains('aside strong', 'Андрій');
    cy.contains('aside', 'Продавець');
    cy.contains('a', 'Мої оголошення').should('have.attr', 'href', '/profile/seller');
    cy.contains('a', 'Повідомлення').should('have.attr', 'href', '/chats');
    cy.contains('a', 'Обране').should('have.attr', 'href', '/profile/seller/favorites');
    cy.contains('a', 'Налаштування').should('have.attr', 'href', '/profile/seller/settings');
    cy.contains('a', 'Гаманець');
  });

  it('виділяє активний пункт меню', () => {
    open('/profile/seller', seller);
    cy.contains('a', 'Мої оголошення').should('have.css', 'text-decoration-line', 'underline');
    cy.contains('a', 'Обране').should('not.have.css', 'text-decoration-line', 'underline');
  });

  it('відкриває вкладені сторінки кабінету', () => {
    open('/profile/seller', seller);
    cy.contains('a', 'Обране').click();
    where().should('have.text', '/profile/seller/favorites');
    cy.contains('h1', 'Обране');
    cy.contains('a', 'Налаштування').click();
    where().should('have.text', '/profile/seller/settings');
    cy.contains('h1', 'Налаштування аккаунта');
    cy.contains('a', 'Статистика').click();
    cy.contains('h1', 'Розділ у розробці');
  });

  it('для покупця показує «Мої покупки» та його меню', () => {
    open('/profile/buyer', buyer);
    cy.contains('h1', 'Мої покупки');
    cy.contains('aside', 'Покупець');
    cy.contains('a', 'Мої відгуки');
    cy.contains('a', 'Адреси доставки');
  });

  it('не пускає в кабінет іншої ролі', () => {
    open('/profile/seller', buyer);
    where().should('have.text', '/profile/buyer');
    cy.contains('h1', 'Мої покупки');
  });

  it('невідома роль веде в кабінет користувача', () => {
    open('/profile/admin', seller);
    where().should('have.text', '/profile/seller');
  });

  it('гостя відправляє на вхід', () => {
    open('/profile/seller');
    where().should('have.text', '/login');
    cy.contains('Сторінка входу');
  });

  it('«Вийти» завершує сесію й відкриває вхід', () => {
    open('/profile/seller', seller);
    cy.contains('button', 'Вийти').click();
    where().should('have.text', '/login');
    cy.window().its('localStorage').invoke('getItem', 'findsel:session').should('eq', null);
  });
});
