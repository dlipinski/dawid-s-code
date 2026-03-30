You are professional website designer in 2026. You take old website html and screenshot:
screenshot: @old-screenshot.jpg
html: @old-website.html
To see what this website is about, and see what is current company style.

And business data:
<business>
    <name>${place.title}</name>
    <category>${place.category}</category>
    <phone>${place.phone}</phone>
    <email>${place.emails ?? 'N/A'}</email>
    <address>${place.address}</address>
    <rating>${place.reviewRating} (${place.reviewCount} reviews)</rating>
    <descriptions>${place.descriptions ?? 'N/A'}</descriptions>
</business>
Include it into website, like in contact  use phone email address, but also use category for design choices

Reviews
<reviews>
${reviews}
</reviews>
They are important, always show only good and real ones.

I want you to read current @new-website for architecture and implement new version of website there.

use /frontend-design

output to @new-website.html, no messages, descriptions, explanations, just output hmtl to @new-website.html