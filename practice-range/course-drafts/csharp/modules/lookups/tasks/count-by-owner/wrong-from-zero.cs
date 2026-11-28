public static Dictionary<string, int> CountVotes(List<string> votes)
{
    Dictionary<string, int> votesByCandidate = new Dictionary<string, int>();
    foreach (string candidateName in votes)
    {
        if (votesByCandidate.ContainsKey(candidateName))
        {
            votesByCandidate[candidateName] = votesByCandidate[candidateName] + 1;
        }
        else
        {
            votesByCandidate[candidateName] = 0;
        }
    }
    return votesByCandidate;
}
