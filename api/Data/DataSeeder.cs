using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace api.Data;

public class DataSeeder(
    UserManager<ApplicationUser> userManager,
    RoleManager<IdentityRole> roleManager,
    AppDbContext db)
{
    public async Task SeedAsync()
    {
        await SeedRolesAsync();
        await SeedDivisionsAsync();
        await SeedUsersAsync();
        await SeedFunctionalAreasAsync();
        await SeedSpacesAsync();
        await SeedIdeasAsync();
        await SeedVotesAndCommentsAsync();
    }

    private async Task SeedRolesAsync()
    {
        string[] roles = ["Admin", "User"];

        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
                await roleManager.CreateAsync(new IdentityRole(role));
        }
    }

    private async Task SeedDivisionsAsync()
    {
        string[] names = ["Arizona", "Minnesota", "Virginia", "Corporate"];

        foreach (var name in names)
        {
            if (!await db.Divisions.AnyAsync(d => d.Name == name))
            {
                db.Divisions.Add(new Division { Id = Guid.NewGuid().ToString(), Name = name });
            }
        }

        await db.SaveChangesAsync();
    }

    private async Task SeedUsersAsync()
    {
        // (email, firstName, lastName, userName, password, role, division, position, voter, weight)
        var users = new[]
        {
            ("admin@test.com",         "Admin",     "User",     "admin",         "Admin@123!", "Admin", "Corporate", "System Administrator",    true,  5),
            ("john.doe@test.com",      "John",      "Doe",      "johndoe",       "User@123!",  "User",  "Arizona",   "Sales Representative",    true,  1),
            ("jane.smith@test.com",    "Jane",      "Smith",    "janesmith",     "User@123!",  "User",  "Minnesota", "Design Engineer",          true,  2),
            ("bob.johnson@test.com",   "Bob",       "Johnson",  "bobjohnson",    "User@123!",  "User",  "Arizona",   "Production Supervisor",    true,  2),
            ("alice.williams@test.com","Alice",     "Williams", "alicewilliams", "User@123!",  "User",  "Virginia",  "Accountant",               true,  1),
            ("carlos.martinez@test.com","Carlos",   "Martinez", "carlosmartinez","User@123!",  "User",  "Arizona",   "Press Operator",           true,  1),
            ("emily.chen@test.com",    "Emily",     "Chen",     "emilychen",     "User@123!",  "User",  "Minnesota", "Production Planner",       true,  2),
            ("david.kim@test.com",     "David",     "Kim",      "davidkim",      "User@123!",  "User",  "Virginia",  "Design Engineer",          true,  1),
            ("sarah.nguyen@test.com",  "Sarah",     "Nguyen",   "sarahnguyen",   "User@123!",  "User",  "Minnesota", "Account Manager",          true,  1),
            ("michael.brown@test.com", "Michael",   "Brown",    "michaelbrown",  "User@123!",  "User",  "Arizona",   "Shipping Coordinator",     false, 1),
            ("jessica.taylor@test.com","Jessica",   "Taylor",   "jessicataylor", "User@123!",  "User",  "Virginia",  "Order Entry Specialist",   true,  1),
            ("ryan.anderson@test.com", "Ryan",      "Anderson", "ryananderson",  "User@123!",  "User",  "Arizona",   "Inventory Analyst",        false, 1),
            ("laura.thomas@test.com",  "Laura",     "Thomas",   "laurathomas",   "User@123!",  "User",  "Virginia",  "Financial Analyst",        true,  2),
            ("kevin.jackson@test.com", "Kevin",     "Jackson",  "kevinjackson",  "User@123!",  "User",  "Minnesota", "Press Operator",           true,  1),
            ("megan.white@test.com",   "Megan",     "White",    "meganwhite",    "User@123!",  "User",  "Arizona",   "Material Handler",         false, 1),
            ("chris.harris@test.com",  "Chris",     "Harris",   "chrisharris",   "User@123!",  "User",  "Virginia",  "Coil Processor",           true,  1),
            ("amanda.clark@test.com",  "Amanda",    "Clark",    "amandaclark",   "User@123!",  "User",  "Minnesota", "Sales Manager",            true,  3),
            ("brandon.lewis@test.com", "Brandon",   "Lewis",    "brandonlewis",  "User@123!",  "User",  "Arizona",   "Maintenance Technician",   true,  1),
            ("stephanie.hall@test.com","Stephanie", "Hall",     "stephaniehall", "User@123!",  "User",  "Virginia",  "Scheduling Coordinator",   true,  2),
            ("tyler.young@test.com",   "Tyler",     "Young",    "tyleryoung",    "User@123!",  "User",  "Minnesota", "Shipping Associate",       false, 1),
        };

        foreach (var (email, firstName, lastName, userName, password, role, divisionName, position, voter, weight) in users)
        {
            if (await userManager.FindByEmailAsync(email) is not null)
                continue;

            var division = await db.Divisions.FirstOrDefaultAsync(d => d.Name == divisionName);

            var user = new ApplicationUser
            {
                FirstName      = firstName,
                LastName       = lastName,
                UserName       = userName,
                Email          = email,
                EmailConfirmed = true,
                DivisionId     = division?.Id,
                Position       = position,
                Voter          = voter,
                Weight         = weight,
            };

            var result = await userManager.CreateAsync(user, password);

            if (!result.Succeeded)
                throw new Exception($"Failed to seed user {email}: {string.Join(", ", result.Errors.Select(e => e.Description))}");

            await userManager.AddToRoleAsync(user, role);
        }
    }

    private async Task SeedFunctionalAreasAsync()
    {
        if (await db.FunctionalAreas.AnyAsync())
            return;

        string[] areas =
        [
            "Sales",
            "Order Entry",
            "Design",
            "Production",
            "Planning",
            "Accounting",
            "Finance",
            "Inventory",
            "Material Support",
            "Shipping",
            "Stock Coils",
        ];

        db.FunctionalAreas.AddRange(
            areas.Select(name => new FunctionalArea
            {
                Id = Guid.NewGuid().ToString(),
                Name = name,
            })
        );

        await db.SaveChangesAsync();
    }

    private async Task SeedSpacesAsync()
    {
        if (await db.Spaces.AnyAsync())
            return;

        string[] spaces = ["Kinetic", "Intranet", "Enterprise"];

        db.Spaces.AddRange(
            spaces.Select(name => new Space
            {
                Id = Guid.NewGuid().ToString(),
                Name = name,
            })
        );

        await db.SaveChangesAsync();
    }

    private async Task SeedIdeasAsync()
    {
        if (await db.Ideas.AnyAsync())
            return;

        var users = await db.Users.ToListAsync();
        var spaces = await db.Spaces.ToListAsync();
        var functionalAreas = await db.FunctionalAreas.ToListAsync();

        if (!users.Any() || !spaces.Any() || !functionalAreas.Any())
            return; // Cannot seed ideas without prerequisites

        var random = new Random();
        var statuses = new[] { "Under Review", "Implemented", "Rejected" };

        var ideas = new[]
        {
            ("Improve UI responsiveness", "The current interface feels sluggish during peak usage. We should optimize rendering and reduce load times.", 0, 0),
            ("Add dark mode support", "Many users prefer dark mode for better eye comfort during long sessions. Implement a toggleable dark theme.", 1, 1),
            ("Enhance search functionality", "The search feature doesn't handle partial matches well. Improve fuzzy search and add filters.", 2, 2),
            ("Implement user notifications", "Users need to be notified about important updates. Add a notification system with email and in-app alerts.", 0, 3),
            ("Optimize database queries", "Some reports take too long to load. Review and optimize slow queries.", 1, 4),
            ("Add export to PDF", "Users want to export reports to PDF format. Implement PDF generation for key reports.", 2, 5),
            ("Improve mobile responsiveness", "The mobile version has layout issues. Ensure all features work well on mobile devices.", 0, 6),
            ("Add bulk operations", "Users often need to perform actions on multiple items. Implement bulk edit and delete features.", 1, 7),
            ("Enhance security measures", "Current security could be improved. Add two-factor authentication and better password policies.", 2, 8),
            ("Implement audit logging", "We need better tracking of user actions. Add comprehensive audit logs for compliance.", 0, 9),
            ("Add data visualization", "Reports would be more useful with charts and graphs. Implement data visualization components.", 1, 0),
            ("Improve error handling", "Error messages are not user-friendly. Provide clear, actionable error messages.", 2, 1),
            ("Add keyboard shortcuts", "Power users want keyboard shortcuts. Implement common shortcuts for efficiency.", 0, 2),
            ("Optimize file uploads", "File uploads are slow and unreliable. Improve upload speed and add progress indicators.", 1, 3),
            ("Add user roles and permissions", "Current permissions are too broad. Implement granular role-based access control.", 2, 4),
            ("Improve onboarding process", "New users struggle with setup. Create a better onboarding flow with tutorials.", 0, 5),
            ("Add API rate limiting", "The API needs protection from abuse. Implement rate limiting and throttling.", 1, 6),
            ("Enhance data backup", "Current backups are insufficient. Improve backup frequency and reliability.", 2, 7),
            ("Add multi-language support", "Users in different regions need localization. Implement internationalization.", 0, 8),
            ("Optimize memory usage", "The application uses too much memory. Profile and optimize memory consumption.", 1, 9),
            ("Add customer portal", "Customers should be able to log in and track their own orders without calling in.", 0, 0),
            ("Automate weekly reports", "Sales reports are generated manually every week. Automating this would save several hours.", 1, 1),
            ("Improve order status visibility", "Customers and reps frequently ask where orders are. A live status tracker would reduce inbound calls.", 2, 2),
            ("Add barcode scanning to inventory", "Manual inventory counts are error-prone. Barcode scanning would speed up cycle counts.", 0, 7),
            ("Create a shared company calendar", "Deadlines and plant shutdowns aren't visible across departments. A shared calendar would help coordination.", 1, 4),
            ("Digitize the change order process", "Change orders still go through paper forms. Moving this online would cut approval time significantly.", 2, 1),
            ("Add a drawing revision tracker", "Design changes are hard to trace. A revision history tied to each job would prevent outdated prints from reaching production.", 0, 2),
            ("Integrate shipping carrier tracking", "We manually check carrier sites for delivery status. Direct integration would surface this inside the system.", 1, 9),
            ("Flag overdue jobs on the schedule", "Late jobs blend in with on-time jobs. Visual flagging would let planners triage faster.", 2, 5),
            ("Add a vendor performance dashboard", "We have no easy way to see which vendors consistently miss lead times. A scorecard would support better purchasing decisions.", 0, 8),
            ("Allow partial shipments on orders", "Some orders sit complete except for one item. Letting us ship what's ready would improve cash flow.", 1, 9),
            ("Create a scrap reporting workflow", "Scrap is tracked on paper and aggregated manually. A digital workflow would give real-time visibility into yield.", 2, 3),
            ("Add cost-at-a-glance to job tickets", "Estimators want to see running costs without opening a separate report. Embedding it on the job ticket would help.", 0, 6),
            ("Build a coil yield calculator", "Estimating how many parts we can get from a coil takes too long. A built-in calculator would speed up quoting.", 1, 10),
            ("Add due-date sorting to the work queue", "The work queue doesn't sort by due date by default. This small change would help operators prioritize.", 2, 3),
            ("Create an onboarding checklist for new hires", "New employees don't have a clear list of systems to set up. A guided checklist would reduce IT back-and-forth.", 0, 0),
            ("Add a print preview before job release", "Jobs are sometimes released with missing fields. A preview step would catch errors before they reach the floor.", 1, 2),
            ("Track tooling life by press", "We don't know when tooling is approaching end of life until it breaks. Tracking hits per tool would enable proactive replacement.", 2, 3),
            ("Notify planners when material arrives", "Planners don't always know when a coil has been received. An automatic notification would let them schedule sooner.", 0, 4),
            ("Add a notes field to purchase orders", "Buyers often need to communicate special instructions to vendors. A notes field on the PO would replace informal emails.", 1, 8),
            ("Consolidate month-end close checklists", "Accounting runs month-end off a spreadsheet. Moving it into the system would give the team a single source of truth.", 2, 6),
            ("Add photo attachment to quality holds", "Quality holds are described in text but photos would make the issue immediately clear.", 0, 3),
            ("Create a downtime log for presses", "Press downtime is not formally tracked. A simple log would help maintenance identify recurring issues.", 1, 3),
            ("Show open AR balance on customer record", "Sales reps have to ask accounting if a customer is past due. Showing the AR balance inline would save time.", 2, 6),
            ("Add a quick-quote template library", "Estimators re-enter the same specs repeatedly for common parts. Saved templates would cut quote time.", 0, 0),
            ("Improve the returns and RMA process", "Customers returning parts have no formal intake process. A structured RMA workflow would reduce lost parts and disputes.", 1, 1),
            ("Add alerts for low stock on consumables", "We run out of consumables like lubricant and packaging without warning. Min-quantity alerts would prevent production stoppages.", 2, 7),
            ("Create a shift handoff log", "Production supervisors pass information verbally between shifts. A written log would reduce dropped items.", 0, 3),
            ("Link drawing files directly to job records", "Finding the right print for a job requires jumping to a shared drive. Attaching it to the job record would save clicks.", 1, 2),
            ("Add a customer satisfaction survey after delivery", "We have no structured way to collect feedback post-delivery. A short automated survey would surface issues early.", 2, 0),
            ("Build a freight cost estimator", "Shipping quotes require calling the carrier each time. A built-in estimator using historical rates would speed up order entry.", 0, 9),
            ("Add role-based dashboard views", "Everyone sees the same dashboard regardless of their role. Tailored views would surface relevant data faster.", 1, 0),
            ("Create a formal deviation approval process", "Production deviations from spec are approved verbally. A documented digital process would satisfy audit requirements.", 2, 3),
            ("Add a cycle time benchmark per part number", "We don't track expected vs. actual run time per part. Benchmarks would help scheduling be more accurate.", 0, 3),
            ("Integrate with QuickBooks for invoicing", "Invoices are re-entered manually into QuickBooks after being created here. Direct integration would eliminate double entry.", 1, 6),
            ("Add a job profitability report", "We can see total revenue but not margin per job without a custom export. A built-in report would help sales and ops.", 2, 6),
            ("Flag jobs with no drawing attached", "Jobs sometimes move through the system without a print attached. An automatic flag would catch this at order entry.", 0, 2),
            ("Add time-off request tracking", "Time-off requests are handled through email. A simple in-system tracker would help supervisors plan coverage.", 1, 0),
            ("Create a standard work library", "Best practices for common setups aren't documented anywhere central. A searchable library would help less experienced operators.", 2, 3),
            ("Add a supplier lead time database", "Buyers estimate lead times from memory. A maintained database of supplier lead times would make purchasing more reliable.", 0, 8),
            ("Build a press capacity planning view", "There's no visual way to see which presses are loaded versus available next week. A capacity view would help planners balance the schedule.", 1, 4),
            ("Add a customer credit limit warning at order entry", "Orders occasionally get entered for customers over their credit limit. A warning at entry would let AR intervene earlier.", 2, 1),
            ("Create a material certification repository", "Certs are stored in email and local folders. Centralizing them in the system would make retrieval faster during audits.", 0, 7),
            ("Add estimated ship date to order confirmation emails", "Order confirmations don't include a ship date. Adding it would reduce follow-up calls from customers.", 1, 1),
            ("Track first-pass yield by operator", "We track overall yield but not by operator. This data would help identify training needs.", 2, 3),
            ("Add a bulk price update tool", "Updating pricing for a product line requires editing each record individually. A bulk update tool would save significant time.", 0, 0),
            ("Create an escalation path for stalled approvals", "Approvals sometimes sit for days with no action. Automatic escalation after a threshold would keep things moving.", 1, 6),
            ("Add a part number search by material and gauge", "Finding the right part number requires knowing the exact code. Searching by material type and gauge would be more intuitive.", 2, 2),
            ("Build a tooling inventory tracker", "Tooling is stored in multiple locations and inventoried manually. A digital tracker would reduce time spent locating dies.", 0, 3),
            ("Add a monthly cost trend chart to the finance dashboard", "Finance reviews costs in spreadsheets exported from the system. An embedded trend chart would make the dashboard actionable.", 1, 6),
        };

        foreach (var (title, summary, spaceIndex, faIndex) in ideas)
        {
            var user = users[random.Next(users.Count)];
            var space = spaces[spaceIndex % spaces.Count];
            var functionalArea = functionalAreas[faIndex % functionalAreas.Count];
            var status = statuses[random.Next(statuses.Length)];
            var submittedAt = DateTime.UtcNow.AddDays(-random.Next(30));

            db.Ideas.Add(new Idea
            {
                Title = title,
                Summary = summary,
                SpaceId = space.Id,
                FunctionalAreaId = functionalArea.Id,
                SubmittedById = user.Id,
                SubmittedAt = submittedAt,
                Status = status,
            });
        }

        await db.SaveChangesAsync();
    }

    private async Task SeedVotesAndCommentsAsync()
    {
        if (await db.Votes.AnyAsync() || await db.Comments.AnyAsync())
            return;

        var ideas = await db.Ideas.ToListAsync();
        var users = await db.Users.ToListAsync();

        if (!ideas.Any() || !users.Any())
            return;

        var random = new Random();

        // Add some votes
        foreach (var idea in ideas)
        {
            var voters = users.OrderBy(u => random.Next()).Take(random.Next(1, users.Count / 2)).ToList();
            foreach (var voter in voters)
            {
                db.Votes.Add(new Vote
                {
                    IdeaId = idea.Id,
                    UserId = voter.Id,
                    IsUpvote = random.Next(2) == 0,
                    CreatedAt = DateTime.UtcNow.AddDays(-random.Next(30)),
                });
            }
        }

        // Add some comments
        var commentTexts = new[]
        {
            "Great idea! This would really improve our workflow.",
            "I agree, this has been a pain point for a while.",
            "Have you considered the impact on existing processes?",
            "This sounds promising. Let's discuss the implementation details.",
            "I like this approach. It seems straightforward.",
            "Good thinking! This could save us a lot of time.",
            "Interesting concept. How would this integrate with our current tools?",
            "Solid suggestion. I think this would be well-received.",
            "Nice work on identifying this need.",
            "This aligns well with our goals. Let's move forward.",
            "We've run into this issue too. Would love to see it addressed.",
            "This would save our team a lot of back-and-forth.",
            "I'd prioritize this one — it affects us almost every day.",
            "Has anyone estimated the development effort on this?",
            "This is a quick win. Shouldn't take much to implement.",
            "We tried a workaround for this but it's not sustainable long-term.",
            "Totally agree. This has come up in our team meetings more than once.",
            "Would this also help with the reporting side of things?",
            "I think this could be rolled out in phases to reduce risk.",
            "Our customers have actually asked for something like this directly.",
            "This would improve accuracy and reduce re-work significantly.",
            "I'd add that it should also work on mobile for floor staff.",
            "Good suggestion. We should loop in the affected departments before scoping.",
            "This is something we manually handle right now — automation would be a big help.",
            "Strong support from our team on this one.",
            "Worth considering how this interacts with the approval workflow.",
            "This would cut onboarding time for new staff considerably.",
            "We've been asking for something like this for over a year.",
            "Simple change, big impact. Let's get it on the roadmap.",
            "Could this be extended to cover other departments as well?",
            "I'd suggest piloting this with one team before a full rollout.",
            "This would reduce the number of emails we send back and forth daily.",
            "Seconded. The current process creates unnecessary delays.",
            "Would be even better if it tied into the existing notification system.",
            "This directly supports the efficiency goals we set this quarter.",
            "Makes sense. Let's make sure we document the requirements clearly.",
            "Our supervisor brought this up in last week's standup — glad to see it here.",
            "This would help us stay compliant without adding manual overhead.",
            "I'd vote for this. It removes a step that's easy to miss under pressure.",
            "Agreed — and it would give management better visibility too.",
        };

        foreach (var idea in ideas)
        {
            var commenters = users.OrderBy(u => random.Next()).Take(random.Next(0, 4)).ToList();
            foreach (var commenter in commenters)
            {
                db.Comments.Add(new Comment
                {
                    IdeaId = idea.Id,
                    UserId = commenter.Id,
                    Content = commentTexts[random.Next(commentTexts.Length)],
                    CreatedAt = DateTime.UtcNow.AddDays(-random.Next(30)),
                });
            }
        }

        await db.SaveChangesAsync();
    }
}
