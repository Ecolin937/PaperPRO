import React from 'react';
import { Page } from '../types';

interface FooterProps {
  onNavigate: (page: Page) => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-gray-800 text-white p-6 md:p-8 mt-12">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
        <div className="text-center md:text-left">
          <p className="font-bold text-lg">&copy; {new Date().getFullYear()} PaperPRO.</p>
          <p className="text-sm text-indigo-400 font-bold italic mt-1">Plier, Déployer, Émerveiller.</p>
          <p className="text-xs text-gray-500 mt-2">Fabriqué avec passion pour l'art du papier.</p>
        </div>
        <nav className="flex space-x-6 items-center">
          <a
            onClick={() => onNavigate(Page.Shop)}
            className="text-gray-300 hover:text-indigo-400 cursor-pointer transition-colors"
          >
            Boutique
          </a>
          <a
            onClick={() => onNavigate(Page.About)}
            className="text-gray-300 hover:text-indigo-400 cursor-pointer transition-colors"
          >
            À Propos
          </a>
          <a
            onClick={() => onNavigate(Page.Contact)}
            className="text-gray-300 hover:text-indigo-400 cursor-pointer transition-colors"
          >
            Contact
          </a>
           <a
            onClick={() => onNavigate(Page.Admin)}
            className="text-gray-600 hover:text-gray-400 cursor-pointer transition-colors text-xs uppercase font-bold ml-4 border border-gray-600 px-2 py-1 rounded"
          >
            Accès Admin
          </a>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;