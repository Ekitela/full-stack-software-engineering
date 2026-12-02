
interface CohortMember {
  name: string;
  location: string;
  goals: string[];
  githubUrl?: string;
}

const member: CohortMember = {
  name: "Ekitela Robert",
  location: "Kenya",
  goals: [
    "Become a skilled software developer",
    "Master full-stack software engineering",
    "Build useful real-world applications"
  ],
  githubUrl: "https://github.com/Ekitela"
};

function introduce(member: CohortMember): string {
  return `Hello, my name is ${member.name}. I am from ${member.location}, and my goals are to ${member.goals.join(", ")}.`;
}

console.log(introduce(member));

