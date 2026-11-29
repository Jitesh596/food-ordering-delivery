export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <span className="brand-mark">QB</span>
        <b>
          quickbite<span className="brand-dot">.</span>
        </b>
      </div>
      <p>Good food from neighbourhood kitchens, delivered with care.</p>
      <span>© {new Date().getFullYear()} QuickBite · Web Development 3 Capstone</span>
    </footer>
  );
}
