export interface UserReview {
    Name: string;
    ProfilePicture: string;
    Rating: number;
    Description: string;
    Images: string[] | null;
    When: string;
}

export interface Prospect {
    slug: string
    domain: string
    title: string
    category: string
    phone: string
    emails: string | null
    address: string
    reviewRating: number
    reviewCount: number
    descriptions: string
    userReviews: UserReview[] | null
}