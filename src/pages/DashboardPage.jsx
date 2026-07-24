import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import { Database, Code, History, Terminal, ArrowRight } from 'lucide-react';

export const DashboardPage = () => {
  const { user } = useAuth();

  const cards = [
    {
      title: 'Database Schemas',
      description: 'Upload SQL DDL files, manage versions, and extract relational schema metadata.',
      icon: Database,
      link: '/schemas',
      color: '#6366f1',
    },
    {
      title: 'SQL Terminal',
      description: 'Translate natural language questions into secure queries and view formatted datasets.',
      icon: Code,
      link: '/query',
      color: '#10b981',
    },
    {
      title: 'Execution History',
      description: 'Review past queries, execution statuses, response latencies, and row counts.',
      icon: History,
      link: '/history',
      color: '#f59e0b',
    },
  ];

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.welcome}>Hello, {user?.full_name || 'User'}!</h1>
        <p style={styles.subtitle}>Welcome to your SQL Assistant Workspace.</p>
      </header>

      <div style={styles.grid}>
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} style={styles.card}>
              <div style={{ ...styles.iconBg, backgroundColor: `rgba(${parseInt(card.color.slice(1,3),16)}, ${parseInt(card.color.slice(3,5),16)}, ${parseInt(card.color.slice(5,7),16)}, 0.1)` }}>
                <Icon size={24} style={{ color: card.color }} />
              </div>
              <h2 style={styles.cardTitle}>{card.title}</h2>
              <p style={styles.cardDescription}>{card.description}</p>
              <Link to={card.link} style={{ ...styles.actionLink, color: card.color }}>
                <span>Get Started</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    marginBottom: '40px',
  },
  welcome: {
    fontSize: '32px',
    fontWeight: 700,
    color: 'var(--text-primary)',
    margin: '0 0 8px 0',
  },
  subtitle: {
    fontSize: '16px',
    color: 'var(--text-secondary)',
    margin: 0,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '24px',
  },
  card: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '32px',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  iconBg: {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: '20px',
  },
  cardTitle: {
    fontSize: '20px',
    fontWeight: 600,
    color: 'var(--text-primary)',
    margin: '0 0 12px 0',
  },
  cardDescription: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    margin: '0 0 24px 0',
    lineHeight: 1.6,
    flex: 1,
  },
  actionLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 600,
    marginTop: 'auto',
  },
};
