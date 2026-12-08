import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { buildApiUrl, buildAssetUrl, parseJsonResponse, getSiteUrl } from './config/api';

jest.mock('react-router-dom', () => {
  const React = require('react');
  const RouterCtx = React.createContext({
    pathname: '/',
    hash: '',
    state: null,
    navigate: () => {},
  });

  const BrowserRouter = ({ children }) => {
    const [loc, setLoc] = React.useState({
      pathname: globalThis.location.pathname || '/',
      hash: globalThis.location.hash || '',
      state: globalThis.history.state || null,
    });

    const navigate = (to, options = {}) => {
      const target = typeof to === 'string' ? to : to.pathname || '/';
      const [pathname, hashPart] = target.split('#');
      const hash = hashPart ? `#${hashPart}` : '';
      globalThis.history.pushState(options.state || null, '', target);
      setLoc({ pathname: pathname || '/', hash, state: options.state || null });
    };

    return (
      <RouterCtx.Provider value={{ ...loc, navigate }}>
        {children}
      </RouterCtx.Provider>
    );
  };

  const Routes = ({ children }) => {
    const { pathname } = React.useContext(RouterCtx);
    const items = React.Children.toArray(children);
    const exact = items.find((child) => child.props.path === pathname);
    const fallback = items.find((child) => child.props.path === '*');
    const match = exact || fallback;
    return match ? match.props.element : null;
  };

  const Route = () => null;

  const Navigate = ({ to }) => {
    const { navigate } = React.useContext(RouterCtx);
    React.useEffect(() => {
      navigate(to, { replace: true });
    }, [to, navigate]);
    return null;
  };

  const Link = ({ to, onClick, children, ...rest }) => {
    const { navigate } = React.useContext(RouterCtx);
    return (
      <a
        href={typeof to === 'string' ? to : to.pathname}
        onClick={(e) => {
          e.preventDefault();
          if (onClick) onClick(e);
          navigate(to, { state: rest.state });
        }}
        {...rest}
      >
        {children}
      </a>
    );
  };

  const useNavigate = () => React.useContext(RouterCtx).navigate;
  const useLocation = () => {
    const { pathname, hash, state } = React.useContext(RouterCtx);
    return { pathname, hash, state };
  };

  return { BrowserRouter, Routes, Route, Navigate, Link, useNavigate, useLocation };
}, { virtual: true });

describe('My Travel Policy Frontend & SEO', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    window.scrollTo = jest.fn();
    Element.prototype.scrollIntoView = jest.fn();
  });

  test('renders home page hero H1 and sets SEO tags', () => {
    render(<App />);
    const heading = screen.getByRole('heading', {
      level: 1,
      name: /Travel Stress-Free/i,
    });
    expect(heading).toBeInTheDocument();
    expect(document.title).toMatch(/My Travel Policy/i);

    const canonical = document.head.querySelector('link[rel="canonical"]');
    expect(canonical).toHaveAttribute('href', 'https://mytravelpolicy.in/');

    const robots = document.head.querySelector('meta[name="robots"]');
    expect(robots).toHaveAttribute('content', 'index, follow');

    const jsonLd = document.head.querySelector('script[data-seo-jsonld="true"]');
    expect(jsonLd).toBeInTheDocument();
  });

  test('testimonials carousel buttons cycle testimonials', () => {
    render(<App />);
    const nextBtn = screen.getByRole('button', { name: /Next testimonial/i });
    const prevBtn = screen.getByRole('button', { name: /Previous testimonial/i });
    expect(nextBtn).toBeInTheDocument();
    expect(prevBtn).toBeInTheDocument();

    fireEvent.click(nextBtn);
    const headings = screen.getAllByRole('heading', { level: 3 });
    const testimonialNames = headings.map((h) => h.textContent);
    expect(testimonialNames).toContain('Rohan Mehta');
    expect(testimonialNames).toContain('Ananya Iyer');
    expect(testimonialNames).toContain('Vikram Kulkarni');
  });

  test('navigates to /step quote page and supports country search and custom calendar', async () => {
    render(<App />);
    const buyNowBtn = screen.getByRole('button', { name: /Buy Now/i });
    fireEvent.click(buyNowBtn);

    const stepHeading = await screen.findByRole('heading', {
      level: 1,
      name: /Tell us about your trip/i,
    });
    expect(stepHeading).toBeInTheDocument();
    expect(document.title).toMatch(/Trip Details/i);

    const canonical = document.head.querySelector('link[rel="canonical"]');
    expect(canonical).toHaveAttribute('href', 'https://mytravelpolicy.in/step');

    const countryInput = screen.getByRole('combobox', { name: /Select Destination of Travel/i });
    fireEvent.change(countryInput, { target: { value: 'France' } });
    const franceOption = screen.getByRole('button', { name: 'France' });
    fireEvent.click(franceOption);
    expect(countryInput).toHaveValue('France');

    const leavingBtn = screen.getByRole('button', { name: /Leaving date/i });
    fireEvent.click(leavingBtn);
    const leavingDialog = screen.getByRole('dialog', { name: /Choose Leaving date/i });
    expect(leavingDialog).toBeInTheDocument();

    const nextMonthBtn = screen.getByRole('button', { name: /Next month/i });
    fireEvent.click(nextMonthBtn);
    const dayBtns = leavingDialog.querySelectorAll('.ls-cal-day:not(:disabled)');
    fireEvent.click(dayBtns[0]);

    expect(screen.getByRole('dialog', { name: /Choose Return date/i })).toBeInTheDocument();
  });

  test('renders dynamic current copyright year and Info email link in footer', () => {
    render(<App />);
    const year = new Date().getFullYear();
    expect(
      screen.getByText(`Copyright © ${year} My Travel Policy. All rights reserved.`)
    ).toBeInTheDocument();

    const emailLink = screen.getByRole('link', { name: 'Info' });
    expect(emailLink).toHaveAttribute('href', 'mailto:support@mytravelpolicy.com');
  });

  test('API URL helpers resolve same-origin paths and parseJsonResponse handles server errors safely', async () => {
    expect(buildApiUrl('/api/save_trip.php')).toBe('/api/save_trip.php');
    expect(buildAssetUrl('/uploads/sample.png')).toBe('/uploads/sample.png');
    expect(getSiteUrl()).toBe('https://mytravelpolicy.in');

    const mock404 = {
      ok: false,
      status: 404,
      text: async () => '404 Not Found',
    };
    await expect(parseJsonResponse(mock404)).rejects.toThrow(
      'Server returned error (404). Please try again later.'
    );

    const mockHtml200 = {
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html></html>',
    };
    await expect(parseJsonResponse(mockHtml200)).rejects.toThrow(
      'Unexpected server response format. Please try again later.'
    );
  });
});
