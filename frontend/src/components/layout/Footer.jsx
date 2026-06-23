import React from 'react';

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border py-6 px-4 md:px-6">
      <p className="text-sm text-foreground-muted text-center">
        &copy; {year} <span className="font-display font-semibold text-foreground">Margin</span>. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;
