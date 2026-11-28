public static Dictionary<string, int> CountVotes(List<string> votes)
{
    Dictionary<string, int> votesByCandidate = new Dictionary<string, int>();
    foreach (string candidateName in votes)
    {
        votesByCandidate[candidateName] = votesByCandidate[candidateName] + 1;
    }
    return votesByCandidate;
}
