import React, { useState } from 'react';
import Header from '@/components/Header';
import HomeHero from '@/components/HomeHero';
import HorizontalSection from '@/components/HorizontalSection';
import Footer from '@/components/Footer';
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import {
  useHeroContent,
  useContentByFeature,
  useContentByGenre,
} from "@/hooks/useContentQueries";

const Index = () => {
  const navigate = useNavigate();
  const [loadedSections, setLoadedSections] = useState<string[]>(['hero']);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Load hero content first
  const { data: heroContent, isLoading: heroLoading } = useHeroContent();

  // Load feature content based on what sections are loaded
  const { data: newReleaseContent, isLoading: newReleaseLoading } = useContentByFeature("Home New Release");
  const { data: popularContent, isLoading: popularLoading } = useContentByFeature("Home Popular");

  // Load genre content progressively
  const { data: actionContent, isLoading: actionLoading } = useContentByGenre("Action & Adventure");
  const { data: comedyContent, isLoading: comedyLoading } = useContentByGenre("Comedy");
  const { data: crimeContent, isLoading: crimeLoading } = useContentByGenre("Crime");
  const { data: dramaContent, isLoading: dramaLoading } = useContentByGenre("Drama");
  const { data: horrorContent, isLoading: horrorLoading } = useContentByGenre("Horror");
  const { data: familyContent, isLoading: familyLoading } = useContentByGenre("Family");
  const { data: thrillerContent, isLoading: thrillerLoading } = useContentByGenre("Thriller");
  const { data: sciFiContent, isLoading: sciFiLoading } = useContentByGenre("Sci-Fi");

  // Transform database content to display format
  const transformContent = (contentArray: any[]) => {
    const transformedContent = [];

    // Sort content by created_at date (newest first) before processing
    const sortedContent =
      contentArray?.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      ) || [];

    sortedContent.forEach((content) => {
      if (content.content_type === "Movie") {
        transformedContent.push({
          id: content.id,
          content_id: content.content_id,
          title: content.title,
          rating: content.movie?.rating_type || "PG-13",
          score: content.movie?.rating?.toString() || "8.0",
          image: content.movie?.thumbnail_url || "",
          year:
            content.movie?.release_year?.toString() ||
            content.created_at?.split("-")[0],
          description: content.movie?.description || content.description,
          type: "movie",
          content_type: content.content_type,
          genre: content.genre,
          movie: content.movie,
          originalData: content,
        });
      } else if (content.content_type === "Web Series") {
        // If content already has seasonNumber (pre-transformed from queries), use it directly
        if (content.seasonNumber && content.web_series?.seasons) {
          const seasonData = content.web_series.seasons[0]; // Already filtered to single season
          transformedContent.push({
            id: content.id, // Already includes season info
            content_id: content.content_id,
            title: content.title,
            rating: seasonData?.rating_type || "TV-MA",
            score: seasonData?.rating?.toString() || "8.0",
            image: seasonData?.thumbnail_url || "",
            year:
              seasonData?.release_year?.toString() ||
              content.created_at?.split("-")[0],
            description:
              seasonData?.season_description ||
              content.description,
            type: "series",
            seasonNumber: content.seasonNumber,
            content_type: content.content_type,
            genre: content.genre,
            web_series: content.web_series,
            originalData: content,
          });
        } else if (content.web_series?.seasons) {
          // Fallback: Create a card for each season (for any content not pre-transformed)
          content.web_series.seasons.forEach((season: any, index: number) => {
            transformedContent.push({
              id: `${content.id}-season-${index + 1}`,
              content_id: content.content_id,
              title: content.title,
              rating: season.rating_type || "TV-MA",
              score: season.rating?.toString() || "8.0",
              image: season.thumbnail_url || "",
              year:
                season.release_year?.toString() ||
                content.created_at?.split("-")[0],
              description:
                season.season_description ||
                content.web_series?.description ||
                content.description,
              type: "series",
              seasonNumber: index + 1,
              content_type: content.content_type,
              genre: content.genre,
              web_series: content.web_series,
              originalData: content,
            });
          });
        }
      } else if (content.content_type === "Show") {
        transformedContent.push({
          id: content.id,
          content_id: content.content_id,
          title: content.title,
          rating: content.show?.rating_type || "TV-PG",
          score: content.show?.rating?.toString() || "8.0",
          image: content.show?.thumbnail_url || "",
          year:
            content.show?.release_year?.toString() ||
            content.created_at?.split("-")[0],
          description: content.show?.description || content.description,
          type: "show",
          content_type: content.content_type,
          genre: content.genre,
          show: content.show,
          originalData: content,
        });
      }
    });

    return transformedContent;
  };

  // Create sections array with loading states
  const sections = [
    {
      title: "New Release",
      contents: transformContent(newReleaseContent || []),
      isLoading: newReleaseLoading,
      originalData: newReleaseContent || []
    },
    {
      title: "Popular",
      contents: transformContent(popularContent || []),
      isLoading: popularLoading,
      originalData: popularContent || []
    },
    {
      title: "Action & Adventure",
      contents: transformContent(actionContent || []),
      isLoading: actionLoading,
      originalData: actionContent || []
    },
    {
      title: "Comedy",
      contents: transformContent(comedyContent || []),
      isLoading: comedyLoading,
      originalData: comedyContent || []
    },
    {
      title: "Crime",
      contents: transformContent(crimeContent || []),
      isLoading: crimeLoading,
      originalData: crimeContent || []
    },
    {
      title: "Drama",
      contents: transformContent(dramaContent || []),
      isLoading: dramaLoading,
      originalData: dramaContent || []
    },
    {
      title: "Horror",
      contents: transformContent(horrorContent || []),
      isLoading: horrorLoading,
      originalData: horrorContent || []
    },
    {
      title: "Family",
      contents: transformContent(familyContent || []),
      isLoading: familyLoading,
      originalData: familyContent || []
    },
    {
      title: "Thriller",
      contents: transformContent(thrillerContent || []),
      isLoading: thrillerLoading,
      originalData: thrillerContent || []
    },
    {
      title: "Sci-Fi",
      contents: transformContent(sciFiContent || []),
      isLoading: sciFiLoading,
      originalData: sciFiContent || []
    },
  ];

  const handleSeeMore = (title: string, originalData: any[]) => {
    navigate("/see-more", { state: { title, contents: originalData } });
  };

  // Show loading only for hero initially
  if (heroLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="pt-20">
          <div className="container mx-auto px-6 py-8">
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <div className="text-lg text-primary">
                  Loading...
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <HomeHero content={transformContent(heroContent || [])} />

      <div className="container mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8 space-y-6 md:space-y-8 min-h-[70vh] sm:min-h-[75vh] md:min-h-[80vh]">
        {sections.map((section) => (
          <div key={section.title}>
            {section.isLoading ? (
              <div className="mb-8">
                <h2 className="section-title mb-2">{section.title}</h2>
                <div className="flex space-x-4 overflow-x-auto pb-4">
                  {[...Array(6)].map((_, index) => (
                    <div key={index} className="w-[280px] h-[160px] flex-shrink-0 bg-gray-800 animate-pulse rounded-lg"></div>
                  ))}
                </div>
              </div>
            ) : section.contents && section.contents.length > 0 ? (
              <HorizontalSection
                title={section.title}
                contents={section.contents}
                onSeeMore={() => handleSeeMore(section.title, section.originalData)}
                limitCards={true}
              />
            ) : null}
          </div>
        ))}
      </div>
      <Footer />
    </div>
  );
};

export default Index;