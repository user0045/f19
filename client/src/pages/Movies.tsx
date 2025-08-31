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

const Movies = () => {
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

  const movies = allContent?.movies || [];

  // Filter movies for hero content (movies with Type Hero feature, latest 5)
  const heroMovies =
    movies
      ?.filter((content) => 
        content.content_type === "Movie" && 
        content.movie?.feature_in?.includes("Type Hero")
      )
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
      .slice(0, 5)
      .map((content) => ({
        id: content.id,
        title: content.title,
        description: content.movie?.description || content.description,
        rating: content.movie?.rating_type || "R",
        year:
          content.movie?.release_year?.toString() ||
          content.created_at?.split("-")[0],
        score: content.movie?.rating?.toString() || "8.0",
        image: content.movie?.thumbnail_url || "",
        videoUrl: content.movie?.video_url,
        type: "movie",
        // Include all original data for MoreInfo page
        originalData: content,
        content_type: content.content_type,
        genre: content.genre,
        content_id: content.content_id,
        movie: content.movie,
        created_at: content.created_at,
        updated_at: content.updated_at
      })) || [];

  // Filter movies for sections
  const getMoviesByFeature = (featureType: string) => {
    return (
      movies
        ?.filter((content) => {
          return (
            content.content_type === "Movie" &&
            content.movie?.feature_in?.includes(featureType)
          );
        })
        .map((content) => ({
          id: content.id,
          title: content.title,
          rating: content.movie?.rating_type || "R",
          score: content.movie?.rating?.toString() || "8.0",
          image: content.movie?.thumbnail_url || "",
          year:
            content.movie?.release_year?.toString() ||
            content.created_at?.split("-")[0],
          description: content.movie?.description || content.description,
          type: "movie",
          // Include all original data for MoreInfo page
          originalData: content,
          content_type: content.content_type,
          genre: content.genre,
          content_id: content.content_id,
          movie: content.movie,
          created_at: content.created_at,
          updated_at: content.updated_at
        })) || []
    );
  };

  // Transform movies for display (Movies only)
  const getMoviesFromContent = (genreContent: any[] | undefined) => {
    if (!genreContent) return [];

    return (
      genreContent
        .filter((content) => content.content_type === "Movie")
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        )
        .slice(0, 15)
        .map((content) => ({
          id: content.content_id || content.id,
          title: content.title,
          rating: content.movie?.rating_type || "R",
          score: content.movie?.rating?.toString() || "8.0",
          image: content.movie?.thumbnail_url || "",
          year:
            content.movie?.release_year?.toString() ||
            content.created_at?.split("-")[0],
          description: content.movie?.description || content.description,
          type: "movie",
          // Include all original data for MoreInfo page
          originalData: content,
          content_type: content.content_type,
          genre: content.genre,
          content_id: content.content_id,
          movie: content.movie,
          created_at: content.created_at,
          updated_at: content.updated_at
        })) || []
    );
  };

  const transformToMovies = (contentList: any[] | undefined) => {
    if (!contentList) return [];

    return contentList
      .filter((content) => content.content_type === "Movie")
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 15)
      .map((content) => ({
        id: content.id,
        title: content.title,
        rating: content.movie?.rating_type || "R",
        score: content.movie?.rating?.toString() || "8.0",
        image: content.movie?.thumbnail_url || "",
        year: content.movie?.release_year?.toString() || content.created_at?.split("-")[0],
        description: content.movie?.description || content.description,
        type: "movie",
        originalData: content,
        content_type: content.content_type,
        genre: content.genre,
        content_id: content.content_id,
        movie: content.movie,
        created_at: content.created_at,
        updated_at: content.updated_at
      }));
  };

  const sections = [
    {
      title: "New Release",
      contents: getMoviesByFeature("Home New Release"),
    },
    { 
      title: "Popular", 
      contents: getMoviesByFeature("Home Popular") 
    },
    {
      title: "Action & Adventure",
      contents: getMoviesFromContent(actionContent || []),
    },
    { title: "Comedy", contents: getMoviesFromContent(comedyContent || []) },
    { title: "Crime", contents: getMoviesFromContent(crimeContent || []) },
    { title: "Drama", contents: getMoviesFromContent(dramaContent || []) },
    { title: "Horror", contents: getMoviesFromContent(horrorContent || []) },
    { title: "Family", contents: getMoviesFromContent(familyContent || []) },
    { title: "Thriller", contents: getMoviesFromContent(thrillerContent || []) },
    { title: "Sci-Fi", contents: getMoviesFromContent(sciFiContent || []) },
  ].filter(section => section.contents && section.contents.length > 0);

  const handleSeeMore = (title: string, contentType: string) => {
    let filteredContents = [];

    // Get the specific section's content based on title
    const section = sections.find(s => s.title === title);
    if (section) {
      filteredContents = section.contents.map(content => content.originalData || content);
    } else {
      // Fallback to all movies if section not found
      filteredContents = allContent?.movies || [];
    }

    navigate("/see-more", { 
      state: { 
        title: `${title} Movies`, 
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
        <HeroSlider contents={heroMovies} />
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
              onSeeMore={() => handleSeeMore("New Release", "movies")}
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
              onSeeMore={() => handleSeeMore("Popular", "movies")}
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
              onSeeMore={() => handleSeeMore("Action & Adventure", "movies")}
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
              onSeeMore={() => handleSeeMore("Comedy", "movies")}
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
              onSeeMore={() => handleSeeMore("Crime", "movies")}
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
              onSeeMore={() => handleSeeMore("Drama", "movies")}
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
              onSeeMore={() => handleSeeMore("Horror", "movies")}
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
              onSeeMore={() => handleSeeMore("Family", "movies")}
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
              onSeeMore={() => handleSeeMore("Thriller", "movies")}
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
              onSeeMore={() => handleSeeMore("Sci-Fi", "movies")}
              limitCards={true}
            />
          )
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Movies;