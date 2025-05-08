"use client";

import type { FC } from 'react';
import { useState, useEffect } from 'react';

interface FormattedEventDateProps {
  date: string; // ISO date string
}

const FormattedEventDate: FC<FormattedEventDateProps> = ({ date }) => {
  const [formattedDate, setFormattedDate] = useState<string>('');

  useEffect(() => {
    if (date) {
      const d = new Date(date);
      const datePart = d.toLocaleDateString('fr-FR', { year: 'numeric', month: '2-digit', day: '2-digit' });
      const timePart = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      setFormattedDate(`${datePart} à ${timePart}`);
    } else {
      setFormattedDate('Date non disponible');
    }
  }, [date]);

  if (!formattedDate && date) {
    // Placeholder while date is being formatted on the client
    return <span>Chargement de la date...</span>;
  }
  
  if (!date) {
    return <span>Date non disponible</span>;
  }

  return <>{formattedDate}</>;
};

export default FormattedEventDate;
