import React, { useState, useEffect } from "react";
import Role from "../components/Role";
import Footer from "../components/Footer";
import { getAllJobs } from "../Data/jobsData";
import styles from "./CareersPage.module.css";
import Framecomponent2 from "../components/Frame-Component2";
import Header from "../components/Header";

import "./LogoPreloader.css";

const LogoPreloader = () => (
  <div className="logo-flash-container">
    <img
      
      className="logo-flash"
      src="/trade-it-ilogo-1@2x.png"
      alt="Loading TradeIT Logo"
    />
  </div>
);

const CareersPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        // Add a minimum loading time to ensure preloader is visible
        const startTime = Date.now();
        const minLoadTime = 1500; // 1.5 seconds to match animation duration
        
        const jobsData = getAllJobs();
        
        // Debug logging to check if jobs are loaded correctly
        console.log("Jobs loaded:", jobsData);
        console.log("First job:", jobsData[0]);
        
        setJobs(jobsData);
        
        // Ensure minimum loading time
        const elapsedTime = Date.now() - startTime;
        const remainingTime = Math.max(0, minLoadTime - elapsedTime);
        
        setTimeout(() => {
          setLoading(false);
        }, remainingTime);
        
      } catch (error) {
        console.error("Error loading jobs:", error);
        setLoading(false);
      }
    };

    loadJobs();
  }, []);

  if (loading) {
    return (
      <div className={styles.careersPage}>
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'var(--color-gray-100)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999
        }}>
          <LogoPreloader />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.careersPage}>
      <Header />
      <main className={styles.homePage}>
        <div className={styles.homePageChild} />
        {/* <Header /> */}
        <main className={styles.frameParent}>
          <Framecomponent2/>
          {/* Jobs Section */}
          <section className={styles.jobsSection}>
            <div className={styles.jobsContainer}>
              {jobs && jobs.length > 0 ? (
                jobs.map((job, index) => {
                  // Debug each job to ensure all properties exist
                  console.log(`Job ${index}:`, {
                    id: job.id,
                    title: job.title,
                    shortDescription: job.shortDescription,
                    location: job.location,
                    type: job.type,
                    image: job.image
                  });
                  return (
                    <Role
                      key={`job-${job.id}-${index}`} // More unique key
                      jobId={job.id}
                      jobTitle={job.title}
                      jobDescription={job.shortDescription}
                      location={job.location}
                      jobType={job.type}
                      frame14={job.image}
                      className={index % 2 === 0 ? styles.evenRole : styles.oddRole}
                      // Add debugging props
                      data-job-index={index}
                      data-job-id={job.id}
                    />
                  );
                })
              ) : (
                <div style={{
                  color: 'white',
                  textAlign: 'center',
                  padding: '40px',
                  fontSize: '18px'
                }}>
                  No jobs available at the moment.
                </div>
              )}
            </div>
          </section>
        </main>
        <div className={styles.homePageItem} />
        <Footer/>
      </main>
    </div>
  );
};

export default CareersPage;