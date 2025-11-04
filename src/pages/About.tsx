import React from 'react';
import {
  TargetIcon,
  BuildingIcon,
  ChartIcon,
  TrendingUpIcon,
  SearchIcon,
  UsersIcon,
  SmartphoneIcon,
  EyeIcon,
  ScaleIcon,
  GlobeIcon,
  RocketIcon,
  MailIcon,
  PhoneIcon,
  MapPinIcon,
  GlobeWebIcon
} from '../components/Icons';

const About: React.FC = () => {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <div className="container" style={{ padding: '40px 0' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '16px', color: '#111827' }}>
            À Propos de Landila
          </h1>
          <p style={{ fontSize: '1.125rem', color: '#6b7280', maxWidth: '600px', margin: '0 auto' }}>
            La plateforme de transparence et de suivi des engagements gouvernementaux de la République Démocratique du Congo
          </p>
        </div>

        {/* Mission Section */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              backgroundColor: '#2563eb', 
              borderRadius: '12px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              marginRight: '20px'
            }}>
              <TargetIcon size={24} color="white" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Notre Mission
              </h2>
              <p style={{ color: '#6b7280', fontSize: '1.125rem' }}>
                Promouvoir la transparence et la redevabilité dans la gestion publique
              </p>
            </div>
          </div>
          
          <p style={{ color: '#4b5563', lineHeight: '1.6', fontSize: '1rem' }}>
            Landila est une plateforme innovante conçue pour suivre, analyser et rendre compte des engagements 
            gouvernementaux de la République Démocratique du Congo. Notre objectif est de renforcer la confiance 
            entre les citoyens et les institutions publiques en fournissant un accès transparent aux informations 
            sur les projets, les budgets et les performances des ministères.
          </p>
        </div>

        {/* Features Grid */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '24px', color: '#111827', textAlign: 'center' }}>
            Nos Fonctionnalités
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '24px' 
          }}>
            <div className="card">
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#f0f9ff', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <BuildingIcon size={20} color="#2563eb" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Cartographie Ministérielle
              </h3>
              <p style={{ color: '#6b7280', lineHeight: '1.5' }}>
                Visualisez l'organisation des ministères, leurs structures et leurs responsabilités 
                à travers une interface cartographique interactive.
              </p>
            </div>

            <div className="card">
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#f0fdf4', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <ChartIcon size={20} color="#16a34a" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Suivi des Engagements
              </h3>
              <p style={{ color: '#6b7280', lineHeight: '1.5' }}>
                Suivez en temps réel l'avancement des engagements gouvernementaux avec des indicateurs 
                de performance et des rapports détaillés.
              </p>
            </div>

            <div className="card">
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#fef3c7', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <TrendingUpIcon size={20} color="#f59e0b" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Analytics Avancées
              </h3>
              <p style={{ color: '#6b7280', lineHeight: '1.5' }}>
                Analysez les tendances, les performances et l'impact des politiques publiques 
                grâce à nos outils d'analyse de données.
              </p>
            </div>

            <div className="card">
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#fef2f2', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <SearchIcon size={20} color="#dc2626" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Transparence Totale
              </h3>
              <p style={{ color: '#6b7280', lineHeight: '1.5' }}>
                Accédez à toutes les informations publiques de manière transparente et 
                compréhensible pour tous les citoyens.
              </p>
            </div>

            <div className="card">
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#f3e8ff', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <UsersIcon size={20} color="#7c3aed" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Collaboration
              </h3>
              <p style={{ color: '#6b7280', lineHeight: '1.5' }}>
                Facilitez la collaboration entre les différents acteurs du secteur public 
                et les organisations de la société civile.
              </p>
            </div>

            <div className="card">
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#ecfdf5', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <SmartphoneIcon size={20} color="#10b981" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Accessibilité Mobile
              </h3>
              <p style={{ color: '#6b7280', lineHeight: '1.5' }}>
                Accédez à toutes les fonctionnalités depuis votre mobile ou tablette 
                avec une interface optimisée pour tous les appareils.
              </p>
            </div>
          </div>
        </div>

        {/* Values Section */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '24px', color: '#111827', textAlign: 'center' }}>
            Nos Valeurs
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '24px' 
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '3rem', 
                marginBottom: '16px',
                display: 'flex',
                justifyContent: 'center'
              }}>
                <EyeIcon size={48} color="#2563eb" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Transparence
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                Nous croyons en la transparence totale dans la gestion des affaires publiques
              </p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '3rem', 
                marginBottom: '16px',
                display: 'flex',
                justifyContent: 'center'
              }}>
                <ScaleIcon size={48} color="#16a34a" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Redevabilité
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                Nous promouvons la responsabilité et la redevabilité des institutions publiques
              </p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '3rem', 
                marginBottom: '16px',
                display: 'flex',
                justifyContent: 'center'
              }}>
                <GlobeIcon size={48} color="#f59e0b" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Inclusion
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                Nous nous engageons pour l'inclusion et l'égalité d'accès à l'information
              </p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '3rem', 
                marginBottom: '16px',
                display: 'flex',
                justifyContent: 'center'
              }}>
                <RocketIcon size={48} color="#dc2626" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Innovation
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                Nous utilisons la technologie pour moderniser la gouvernance publique
              </p>
            </div>
          </div>
        </div>


        {/* Contact Section */}
        <div className="card">
          <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '24px', color: '#111827', textAlign: 'center' }}>
            Contactez-Nous
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '24px' 
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#f0f9ff', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                margin: '0 auto 12px'
              }}>
                <MailIcon size={20} color="#2563eb" />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '4px', color: '#111827' }}>
                Email
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                contact@landila.cd
              </p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#f0fdf4', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                margin: '0 auto 12px'
              }}>
                <PhoneIcon size={20} color="#16a34a" />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '4px', color: '#111827' }}>
                Téléphone
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                +243 81 123 4567
              </p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#fef3c7', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                margin: '0 auto 12px'
              }}>
                <MapPinIcon size={20} color="#f59e0b" />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '4px', color: '#111827' }}>
                Adresse
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                Kinshasa, RDC
              </p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#fef2f2', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                margin: '0 auto 12px'
              }}>
                <GlobeWebIcon size={20} color="#dc2626" />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '4px', color: '#111827' }}>
                Site Web
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                www.landila.cd
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
