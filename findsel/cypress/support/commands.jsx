import { mount } from 'cypress/react18';
import { MemoryRouter, RouterProvider, createMemoryRouter, useLocation } from 'react-router-dom';
import RequireAuth from '../../src/components/RequireAuth.jsx';
import AuthProvider from '../../src/context/AuthProvider.jsx';
import CartProvider from '../../src/context/CartProvider.jsx';
import FavoritesProvider from '../../src/context/FavoritesProvider.jsx';
import { stubUser } from './api.js';

// Показує поточну адресу, щоб у тестах перевіряти навігацію
function LocationProbe() {
  const location = useLocation();
  return <div data-cy="location">{`${location.pathname}${location.search}`}</div>;
}

function Providers({ children }) {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <CartProvider>{children}</CartProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}

// Підготовка: чистимо localStorage, за потреби «входимо» й наповнюємо кошик
function prepare({ user, cart, userDelay, session } = {}) {
  window.localStorage.clear();
  if (session) window.localStorage.setItem('findsel:session', String(session));
  if (cart) {
    window.localStorage.setItem('findsel:cart', typeof cart === 'string' ? cart : JSON.stringify(cart));
  }
  if (user) {
    window.localStorage.setItem('findsel:session', String(user.id));
    stubUser(user, undefined, userDelay);
  }
}

Cypress.Commands.add('mount', mount);

// cy.mountApp(<Компонент />, { route, user, cart, session, userDelay, protect })
// Компонент у Router з усіма провайдерами. Якщо задано user, компонент монтується за RequireAuth
// (як у застосунку), тому user уже завантажений. protect: false вимикає цю обгортку.
Cypress.Commands.add('mountApp', (ui, options = {}) => {
  prepare(options);
  return mount(
    <MemoryRouter initialEntries={[options.route ?? '/']}>
      <Providers>
        {options.user && options.protect !== false ? <RequireAuth>{ui}</RequireAuth> : ui}
        <LocationProbe />
      </Providers>
    </MemoryRouter>
  );
});

// cy.mountRouter(routes, { route, user, cart }) — для layout-ів (потрібен data router)
Cypress.Commands.add('mountRouter', (routes, options = {}) => {
  prepare(options);
  const router = createMemoryRouter(routes, { initialEntries: [options.route ?? '/'] });
  return mount(
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  );
});
