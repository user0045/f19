import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import HeroSlider from "@/components/HeroSlider";
import HorizontalSection from "@/components/HorizontalSection";
import Footer from "@/components/Footer";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAllContent,
  useContentByFeature,
  useContentByGenre,
} from "@/hooks/useContentQueries";

const WebSeries = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  const { data: allContent } = useAllContent();
  const { data: heroContent, isLoading: heroLoading } = useContentByFeature("Home Hero");
  const { data: newReleases, isLoading: newReleaseLoading } = useContentByFeature("Home New Release");
  const { data: popular, isLoading: popularLoading } = useContentByFeature("Home Popular");
  const { data: actionContent, isLoading: actionLoading } = useContentByGenre("Action & Adventure");
  const { data: comedyContent, isLoading: comedyLoading } = useContentByGenre("Comedy");
  const { data: crimeContent, isLoading: crimeLoading } = useContentByGenre("Crime");
  const { data: dramaContent, isLoading: dramaLoading } = useContentByGenre("Drama");
  const { data: horrorContent, isLoading: horrorLoading } = useContentByGenre("Horror");
  const { data: familyContent, isLoading: familyLoading } = useContentByGenre("Family");
  const { data: thrillerContent, isLoading: thrillerLoading } = useContentByGenre("Thriller");
  const { data: sciFiContent, isLoading: sciFiLoading } = useContentByGenre("Sci-Fi");

  // Transform feature content to web series format (Web Series only)
  const transformToWebSeries = (featureContent: any[]) => {
    return (
      featureContent
        ?.filter((content) => content.content_type === "Web Series")
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        )
        .slice(0, 15)
        .map((content) => {
          const seasonData = content.web_series?.seasons?.[0];
          return {
            id: content.id, // Already includes season info
            content_id: content.content_id || content.web_series?.content_id,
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
            seasonNumber: content.seasonNumber || 1,
            videoUrl: seasonData?.episodes?.[0]?.video_url || "",
            originalData: content, // Include the full original data
            // Add essential fields for details page
            content_type: "Web Series",
            web_series: content.web_series,
            genre: content.genre
          };
        }) || []
    );
  };

  const webSeries = allContent?.webSeries || [];

  // Filter web series for hero content (web series with Type Hero feature, latest 5) 
  const heroWebSeries =
    webSeries
      ?.filter((content) => 
        content.content_type === "Web Series" &&
        content.web_series?.seasons?.some((season) =>
          season.feature_in?.includes("Type Hero")
        )
      )
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
      .slice(0, 5)
      .map((content) => {
        // Find the season with "Type Hero" feature or use first season as fallback
        const heroSeason = content.web_series?.seasons?.find((season) =>
          season.feature_in?.includes("Type Hero")
        ) || content.web_series?.seasons?.[0];

        // Get the season number - check if the content already has a seasonNumber property
        // This property is set when the content is transformed from individual season entries
        let actualSeasonNumber = content.seasonNumber || 1;

        // If no seasonNumber property exists, calculate it from the seasons array
        if (!content.seasonNumber && heroSeason && content.web_series?.seasons) {
          const seasonIndex = content.web_series.seasons.findIndex((season) =>
            season.season_id === heroSeason.season_id
          );
          actualSeasonNumber = seasonIndex >= 0 ? seasonIndex + 1 : 1;
        }

        return {
          id: content.id,
          title: content.title,
          description: heroSeason?.season_description || content.description,
          rating: heroSeason?.rating_type || "TV-14",
          year:
            heroSeason?.release_year?.toString() ||
            content.created_at?.split("-")[0],
          score: heroSeason?.rating?.toString() || "8.0",
          image: heroSeason?.thumbnail_url || "",
          videoUrl: heroSeason?.video_url,
          type: "series",
          seasonNumber: actualSeasonNumber,
          // Include all original data for MoreInfo page
          originalData: content,
          content_type: content.content_type,
          genre: content.genre,
          content_id: content.content_id,
          web_series: content.web_series,
          created_at: content.created_at,
          updated_at: content.updated_at
        };
      }) || [];

  // Filter web series from content (now each entry is already a separate season)
  const getWebSeriesFromContent = (genreContent: any[]) => {
    return (
      (genreContent || [])
        .filter((content) => content.content_type === "Web Series")
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        )
        .slice(0, 15)
        .map((content) => {
          const seasonData = content.web_series?.seasons?.[0];
          return {
            id: content.id, // Already includes season info
            content_id: content.content_id || content.web_series?.content_id,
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
            seasonNumber: content.seasonNumber || 1,
            originalData: content, // Include the full original data
          };
        }) || []
    );
  };

  const sections = [
    {
      title: "New Release",
      contents: transformToWebSeries(newReleases || []),
    },
    { title: "Popular", contents: transformToWebSeries(popular || []) },
    {
      title: "Action & Adventure",
      contents: getWebSeriesFromContent(actionContent || []),
    },
    { title: "Comedy", contents: getWebSeriesFromContent(comedyContent || []) },
    { title: "Crime", contents: getWebSeriesFromContent(crimeContent || []) },
    { title: "Drama", contents: getWebSeriesFromContent(dramaContent || []) },
    { title: "Horror", contents: getWebSeriesFromContent(horrorContent || []) },
    { title: "Family", contents: getWebSeriesFromContent(familyContent || []) },
    { title: "Thriller", contents: getWebSeriesFromContent(thrillerContent || []) },
    { title: "Sci-Fi", contents: getWebSeriesFromContent(sciFiContent || []) },
  ].filter(section => section.contents && section.contents.length > 0);

  const handleSeeMore = (title: string, contentType: string) => {
    let filteredContents = [];

    // Get the specific section's content based on title
    const section = sections.find(s => s.title === title);
    if (section) {
      filteredContents = section.contents.map(content => content.originalData || content);
    } else {
      // Fallback to all web series if section not found
      filteredContents = allContent?.webSeries || [];
    }

    navigate("/see-more", { 
      state: { 
        title: `${title} Web Series`, 
        contents: filteredContents 
      } 
    });
  };

  // Skeleton component for loading sections
  const SectionSkeleton = () => (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="flex space-x-4 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex-shrink-0">
            <Skeleton className="h-64 w-44 rounded-lg" />
            <Skeleton className="h-4 w-32 mt-2" />
            <Skeleton className="h-3 w-24 mt-1" />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      {heroLoading ? (
        <div className="h-96 bg-muted animate-pulse" />
      ) : (
        <HeroSlider contents={heroWebSeries} />
      )}

      <div className="container mx-auto px-6 py-8 space-y-8 min-h-[80vh]">
        {/* New Release Section */}
        {newReleaseLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "New Release") && (
            <HorizontalSection
              key="New Release"
              title="New Release"
              contents={sections.find(s => s.title === "New Release")!.contents}
              onSeeMore={() => handleSeeMore("New Release", "webSeries")}
              limitCards={true}
            />
          )
        )}

        {/* Popular Section */}
        {popularLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Popular") && (
            <HorizontalSection
              key="Popular"
              title="Popular"
              contents={sections.find(s => s.title === "Popular")!.contents}
              onSeeMore={() => handleSeeMore("Popular", "webSeries")}
              limitCards={true}
            />
          )
        )}

        {/* Action & Adventure Section */}
        {actionLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Action & Adventure") && (
            <HorizontalSection
              key="Action & Adventure"
              title="Action & Adventure"
              contents={sections.find(s => s.title === "Action & Adventure")!.contents}
              onSeeMore={() => handleSeeMore("Action & Adventure", "webSeries")}
              limitCards={true}
            />
          )
        )}

        {/* Comedy Section */}
        {comedyLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Comedy") && (
            <HorizontalSection
              key="Comedy"
              title="Comedy"
              contents={sections.find(s => s.title === "Comedy")!.contents}
              onSeeMore={() => handleSeeMore("Comedy", "webSeries")}
              limitCards={true}
            />
          )
        )}

        {/* Crime Section */}
        {crimeLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Crime") && (
            <HorizontalSection
              key="Crime"
              title="Crime"
              contents={sections.find(s => s.title === "Crime")!.contents}
              onSeeMore={() => handleSeeMore("Crime", "webSeries")}
              limitCards={true}
            />
          )
        )}

        {/* Drama Section */}
        {dramaLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Drama") && (
            <HorizontalSection
              key="Drama"
              title="Drama"
              contents={sections.find(s => s.title === "Drama")!.contents}
              onSeeMore={() => handleSeeMore("Drama", "webSeries")}
              limitCards={true}
            />
          )
        )}

        {/* Horror Section */}
        {horrorLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Horror") && (
            <HorizontalSection
              key="Horror"
              title="Horror"
              contents={sections.find(s => s.title === "Horror")!.contents}
              onSeeMore={() => handleSeeMore("Horror", "webSeries")}
              limitCards={true}
            />
          )
        )}

        {/* Family Section */}
        {familyLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Family") && (
            <HorizontalSection
              key="Family"
              title="Family"
              contents={sections.find(s => s.title === "Family")!.contents}
              onSeeMore={() => handleSeeMore("Family", "webSeries")}
              limitCards={true}
            />
          )
        )}

        {/* Thriller Section */}
        {thrillerLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Thriller") && (
            <HorizontalSection
              key="Thriller"
              title="Thriller"
              contents={sections.find(s => s.title === "Thriller")!.contents}
              onSeeMore={() => handleSeeMore("Thriller", "webSeries")}
              limitCards={true}
            />
          )
        )}

        {/* Sci-Fi Section */}
        {sciFiLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Sci-Fi") && (
            <HorizontalSection
              key="Sci-Fi"
              title="Sci-Fi"
              contents={sections.find(s => s.title === "Sci-Fi")!.contents}
              onSeeMore={() => handleSeeMore("Sci-Fi", "webSeries")}
              limitCards={true}
            />
          )
        )}
      </div>
      <Footer />
    </div>
  );
};

export default WebSeries;