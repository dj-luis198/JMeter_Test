/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 99.20445505171043, "KoPercent": 0.7955449482895783};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7489754098360656, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/74441655-9c95-41bc-9bd1-e571d26a71d1"], "isController": false}, {"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=186158a5-3b98-4a85-b641-670890ff850f"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/fe107c37-2026-40af-842e-f58d7defc291"], "isController": false}, {"data": [0.38461538461538464, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.38461538461538464, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8846153846153846, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fa849f52-01c6-4c51-b923-ebec08325315"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5f157b8f-cb7f-45e1-b8bc-0ce02dbd9803"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/88229774-622c-41d4-913e-43290202a6da"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=71b6124c-3cff-4f92-88c1-b55f650fc8c2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9210526315789473, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6153846153846154, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=518be3ad-1b63-4c0a-9a6e-4bf79169d926"], "isController": false}, {"data": [0.7666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f315bf5d-485c-4824-83b9-702b75b25f85"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/15c5f886-cc80-4d58-a9b7-59a47b05e3c7"], "isController": false}, {"data": [0.8181818181818182, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/5b9c7a19-e0f3-4230-8931-19566d1f04b6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.0, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=490d5834-4ace-4584-92be-6146f17ddb19"], "isController": false}, {"data": [0.631578947368421, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.7272727272727273, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7419a804-0914-4eac-ae72-b37cc908390c"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/22033288-7f20-498f-ac73-42e2e263d752"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/76d07a6c-7a22-404a-9ba8-b9f376de94ee"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "register"], "isController": true}, {"data": [0.7105263157894737, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=76d07a6c-7a22-404a-9ba8-b9f376de94ee"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5f157b8f-cb7f-45e1-b8bc-0ce02dbd9803"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fe107c37-2026-40af-842e-f58d7defc291"], "isController": false}, {"data": [0.3181818181818182, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [0.6923076923076923, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.38636363636363635, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f315bf5d-485c-4824-83b9-702b75b25f85"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/49a024ce-19bc-4591-ae0a-78e0c47e02f3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/518be3ad-1b63-4c0a-9a6e-4bf79169d926"], "isController": false}, {"data": [0.3, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=15c5f886-cc80-4d58-a9b7-59a47b05e3c7"], "isController": false}, {"data": [0.9090909090909091, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.9727272727272728, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.44545454545454544, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9606060606060606, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/71b6124c-3cff-4f92-88c1-b55f650fc8c2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/32a27c39-d645-401b-9d07-b9f75c082f36"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/186158a5-3b98-4a85-b641-670890ff850f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f06cfb8f-049e-4f7a-933f-7e24ac508a5c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5b9c7a19-e0f3-4230-8931-19566d1f04b6"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=49a024ce-19bc-4591-ae0a-78e0c47e02f3"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=22033288-7f20-498f-ac73-42e2e263d752"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/490d5834-4ace-4584-92be-6146f17ddb19"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1257, 10, 0.7955449482895783, 459.7064439140819, 132, 4931, 183.0, 1162.4000000000003, 1408.2999999999997, 2099.7800000000007, 5.11576608291855, 743.3903589036001, 3.72645449074319], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["https://demoqa.com/Account/v1/User/74441655-9c95-41bc-9bd1-e571d26a71d1", 1, 0, 0.0, 1137.0, 1137, 1137, 1137.0, 1137.0, 1137.0, 1137.0, 0.8795074758135445, 0.28085834432717677, 0.5247842458223395], "isController": false}, {"data": ["see books", 55, 0, 0.0, 2166.418181818182, 1644, 2786, 2222.0, 2658.6, 2707.6, 2786.0, 0.23950322676165509, 288.2034692858885, 1.1776354948680992], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=186158a5-3b98-4a85-b641-670890ff850f", 1, 0, 0.0, 701.0, 701, 701, 701.0, 701.0, 701.0, 701.0, 1.4265335235378032, 0.2577233416547789, 0.9835279957203995], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fe107c37-2026-40af-842e-f58d7defc291", 3, 0, 0.0, 365.0, 243, 585, 267.0, 585.0, 585.0, 585.0, 0.028674931419122356, 0.023905110470173293, 0.01838854651551792], "isController": false}, {"data": ["deleteBook", 13, 1, 7.6923076923076925, 1168.076923076923, 143, 3738, 565.0, 3694.4, 3738.0, 3738.0, 0.07137719553508189, 0.013522632747857312, 0.048251456026157], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, 7.6923076923076925, 1168.076923076923, 143, 3738, 565.0, 3694.4, 3738.0, 3738.0, 0.07188834081709394, 0.0136194708188635, 0.04859699361576234], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 11, 0, 0.0, 220.1818181818182, 141, 446, 144.0, 441.0, 446.0, 446.0, 0.17893743696522105, 0.04787974387545955, 0.10205025701922765], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 11, 0, 0.0, 144.54545454545453, 138, 149, 144.0, 149.0, 149.0, 149.0, 0.1789403477949669, 0.1329820358124705, 0.0898196667642705], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 11, 0, 0.0, 258.2727272727273, 137, 569, 147.0, 541.6000000000001, 569.0, 569.0, 0.1789403477949669, 0.04823001561661217, 0.10537209933629399], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 11, 0, 0.0, 192.0909090909091, 136, 415, 147.0, 413.6, 415.0, 415.0, 0.1789519920610389, 0.04823315411020189, 0.10520419845775919], "isController": false}, {"data": ["goToProfile", 13, 1, 7.6923076923076925, 306.53846153846155, 139, 743, 245.0, 618.1999999999998, 743.0, 743.0, 0.07129811937498971, 0.15247257079080584, 0.04608776421437699], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 19, 0, 0.0, 157.21052631578945, 136, 418, 143.0, 151.0, 418.0, 418.0, 0.11150300177817944, 0.08286502378241656, 0.05596928018943773], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 19, 0, 0.0, 184.68421052631578, 135, 422, 143.0, 400.0, 422.0, 422.0, 0.11150496490527946, 0.047465261068334944, 0.06260692005680885], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 4, 0, 0.0, 987.25, 842, 1143, 982.0, 1143.0, 1143.0, 1143.0, 0.061344988881220766, 18.03746357641285, 0.034985813971321215], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 4, 0, 0.0, 1219.25, 962, 1367, 1274.0, 1367.0, 1367.0, 1367.0, 0.06119108445899433, 55.05984535865625, 0.03483828343710321], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 4, 0, 0.0, 372.25, 139, 494, 428.0, 494.0, 494.0, 494.0, 0.062273286317002165, 0.11019452617813273, 0.03448139974779319], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fa849f52-01c6-4c51-b923-ebec08325315", 1, 0, 0.0, 238.0, 238, 238, 238.0, 238.0, 238.0, 238.0, 4.201680672268908, 1.341747636554622, 2.5070575105042017], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5f157b8f-cb7f-45e1-b8bc-0ce02dbd9803", 3, 0, 0.0, 416.0, 377, 476, 395.0, 476.0, 476.0, 476.0, 0.06914672935970129, 0.031287094339187756, 0.04434214089798552], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/88229774-622c-41d4-913e-43290202a6da", 1, 0, 0.0, 251.0, 251, 251, 251.0, 251.0, 251.0, 251.0, 3.9840637450199203, 1.2722547310756973, 2.3772099103585655], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 15, 0, 0.0, 180.26666666666668, 135, 441, 142.0, 434.4, 441.0, 441.0, 0.08109730054118933, 0.0602685993279737, 0.04070704343571417], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 15, 0, 0.0, 177.9333333333333, 135, 429, 140.0, 420.0, 429.0, 429.0, 0.08109905438502586, 0.02982079812282722, 0.045797734227585575], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 15, 0, 0.0, 281.7333333333333, 134, 1172, 140.0, 734.0000000000002, 1172.0, 1172.0, 0.081099492857838, 4.885299339917711, 0.04721299903221272], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 15, 0, 0.0, 261.7333333333333, 134, 1121, 144.0, 704.6000000000003, 1121.0, 1121.0, 0.08109510834306476, 1.6100441191179016, 0.04728964097843952], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=71b6124c-3cff-4f92-88c1-b55f650fc8c2", 1, 0, 0.0, 458.0, 458, 458, 458.0, 458.0, 458.0, 458.0, 2.1834061135371177, 0.39446301855895194, 1.5053561681222707], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 4, 0, 0.0, 141.5, 139, 144, 141.5, 144.0, 144.0, 144.0, 0.06226940859629186, 0.04627638666189268, 0.03496573236608186], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 19, 0, 0.0, 702.7368421052631, 135, 1465, 968.0, 1423.0, 1465.0, 1465.0, 0.09724738711625669, 46.06682103089908, 0.052772302280707145], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 19, 0, 0.0, 304.3684210526315, 133, 1427, 144.0, 1367.0, 1427.0, 1427.0, 0.11150823693739692, 10.588502602103398, 0.0645459377255841], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 19, 0, 0.0, 648.9999999999999, 133, 1329, 691.0, 1245.0, 1329.0, 1329.0, 0.09725336035953032, 15.062793999467665, 0.05287051770778948], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 19, 0, 0.0, 301.94736842105266, 136, 1261, 148.0, 692.0, 1261.0, 1261.0, 0.11149842141708625, 3.477861328239616, 0.06464914124209241], "isController": false}, {"data": ["deleteBooks", 13, 1, 7.6923076923076925, 695.7692307692307, 144, 2416, 472.0, 2118.7999999999997, 2416.0, 2416.0, 0.07317306555743805, 0.013862865935686504, 0.050048134157187], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=518be3ad-1b63-4c0a-9a6e-4bf79169d926", 1, 0, 0.0, 563.0, 563, 563, 563.0, 563.0, 563.0, 563.0, 1.7761989342806395, 0.32089531527531084, 1.2246059058614567], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 15, 0, 0.0, 485.26666666666665, 278, 1613, 290.0, 1168.4000000000003, 1613.0, 1613.0, 0.08103289935713899, 6.580114104451407, 0.18086268806385392], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f315bf5d-485c-4824-83b9-702b75b25f85", 3, 0, 0.0, 391.6666666666667, 260, 484, 431.0, 484.0, 484.0, 484.0, 0.021261365971892474, 0.021323655130013254, 0.013634404610881567], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/15c5f886-cc80-4d58-a9b7-59a47b05e3c7", 3, 0, 0.0, 344.3333333333333, 237, 484, 312.0, 484.0, 484.0, 484.0, 0.0177428703232751, 0.024459979107770195, 0.011378077648714825], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 469.90909090909093, 197, 1202, 354.0, 1113.6, 1195.85, 1202.0, 0.09401428162405398, 0.05774900697415034, 0.04250841053900097], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5b9c7a19-e0f3-4230-8931-19566d1f04b6", 3, 0, 0.0, 835.3333333333334, 244, 1714, 548.0, 1714.0, 1714.0, 1714.0, 0.02212927924937485, 0.026156058904453147, 0.014190976601975406], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 19, 0, 0.0, 155.94736842105263, 135, 400, 142.0, 149.0, 400.0, 400.0, 0.09725037364617242, 0.07227298275853243, 0.04881512895911389], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 19, 0, 0.0, 276.0, 133, 449, 145.0, 445.0, 449.0, 449.0, 0.0972498758784479, 0.10289812627640463, 0.05116415139246467], "isController": false}, {"data": ["login", 22, 0, 0.0, 2538.227272727272, 1617, 5564, 2336.5, 3741.2999999999997, 5315.2999999999965, 5564.0, 0.09602667795707608, 21.021283276517547, 0.17383522640471752], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 19, 0, 0.0, 148.1052631578947, 138, 152, 149.0, 152.0, 152.0, 152.0, 0.11780242672999064, 0.09536934742105688, 0.04187508137667636], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=490d5834-4ace-4584-92be-6146f17ddb19", 1, 0, 0.0, 472.0, 472, 472, 472.0, 472.0, 472.0, 472.0, 2.1186440677966103, 0.38276284427966106, 1.4607057733050848], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 19, 0, 0.0, 907.1052631578946, 279, 1606, 1113.0, 1566.0, 1606.0, 1606.0, 0.09717725643032135, 61.25964640105309, 0.20546776304348938], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 11, 0, 0.0, 457.7272727272727, 281, 718, 562.0, 693.2, 718.0, 718.0, 0.1785076758300607, 0.2766520327561585, 0.40146794671545877], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7419a804-0914-4eac-ae72-b37cc908390c", 1, 0, 0.0, 236.0, 236, 236, 236.0, 236.0, 236.0, 236.0, 4.237288135593221, 1.3531183792372883, 2.5283037605932206], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 2, 33.333333333333336, 983.8333333333333, 139, 1511, 1348.5, 1511.0, 1511.0, 1511.0, 0.09158627427036269, 73.05418520652705, 0.1579058273675052], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/22033288-7f20-498f-ac73-42e2e263d752", 3, 0, 0.0, 637.3333333333334, 246, 1132, 534.0, 1132.0, 1132.0, 1132.0, 0.06504629127729233, 0.029431752889139438, 0.04171262819539906], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/76d07a6c-7a22-404a-9ba8-b9f376de94ee", 3, 0, 0.0, 1160.3333333333333, 534, 2204, 743.0, 2204.0, 2204.0, 2204.0, 0.019024668653687616, 0.022486514284355382, 0.012200064208256707], "isController": false}, {"data": ["register", 23, 4, 17.391304347826086, 938.4347826086957, 226, 1738, 835.0, 1510.8000000000004, 1713.1999999999996, 1738.0, 0.09496558529767582, 0.030208991382905368, 0.04284580117922483], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 19, 0, 0.0, 550.2631578947368, 288, 1568, 299.0, 1509.0, 1568.0, 1568.0, 0.11140558669700026, 14.18393644128046, 0.2475533372569599], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 14, 0, 0.0, 145.64285714285714, 140, 151, 145.0, 150.5, 151.0, 151.0, 0.08821120282275849, 0.06848428344149707, 0.03135632600340243], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=76d07a6c-7a22-404a-9ba8-b9f376de94ee", 1, 0, 0.0, 697.0, 697, 697, 697.0, 697.0, 697.0, 697.0, 1.4347202295552368, 0.25920238522238165, 0.9891723457675754], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5f157b8f-cb7f-45e1-b8bc-0ce02dbd9803", 1, 0, 0.0, 269.0, 269, 269, 269.0, 269.0, 269.0, 269.0, 3.717472118959108, 0.6716136152416357, 2.5630227695167282], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 14, 0, 0.0, 570.7142857142858, 278, 1576, 424.0, 1560.5, 1576.0, 1576.0, 0.09250327065135518, 15.932320436285067, 0.20466090530968772], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 12, 0, 0.0, 166.00000000000006, 136, 414, 143.0, 338.40000000000026, 414.0, 414.0, 0.06169792694965449, 0.045851682039733464, 0.03096946723840079], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 12, 0, 0.0, 212.75, 136, 445, 141.0, 441.1, 445.0, 445.0, 0.061608284260623584, 0.01648502918692467, 0.035135974617386885], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 12, 0, 0.0, 188.25, 137, 423, 141.0, 422.1, 423.0, 423.0, 0.06161555998274764, 0.01660731890159995, 0.0362232100679825], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 12, 0, 0.0, 187.33333333333334, 135, 423, 140.0, 422.7, 423.0, 423.0, 0.06170649306573284, 0.016631828209123307, 0.036336929022106355], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 144.0, 144, 144, 144.0, 144.0, 144.0, 144.0, 6.944444444444444, 2.048068576388889, 4.292805989583334], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fe107c37-2026-40af-842e-f58d7defc291", 1, 0, 0.0, 466.0, 466, 466, 466.0, 466.0, 466.0, 466.0, 2.1459227467811157, 0.3876911212446352, 1.4795131437768239], "isController": false}, {"data": ["https://demoqa.com/books", 55, 0, 0.0, 1426.9818181818182, 1081, 2222, 1288.0, 1988.8, 2131.6, 2222.0, 0.24874384358987114, 297.58411428535896, 0.49117192552609323], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 4, 17.391304347826086, 938.4347826086957, 226, 1738, 835.0, 1510.8000000000004, 1713.1999999999996, 1738.0, 0.0948676596148373, 0.030177840770820356, 0.042801619865287924], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 6, 0, 0.0, 276.3333333333333, 132, 423, 277.5, 423.0, 423.0, 423.0, 0.040451438048622626, 0.010902926661542819, 0.023820524554022896], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 6, 0, 0.0, 232.83333333333334, 134, 428, 141.5, 428.0, 428.0, 428.0, 0.040530134154744046, 0.010924137721395857, 0.023827285899566324], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 14, 0, 0.0, 292.57142857142856, 134, 1168, 143.0, 1067.0, 1168.0, 1168.0, 0.08720459443634689, 11.229696220459443, 0.050196171406859266], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 14, 0, 0.0, 374.6428571428571, 139, 1118, 282.0, 1062.0, 1118.0, 1118.0, 0.08705168382828433, 3.676694904056608, 0.05019316535467343], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 6, 0, 0.0, 139.0, 135, 144, 138.5, 144.0, 144.0, 144.0, 0.040529586598216705, 0.010844830788975954, 0.023114529856795463], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 14, 0, 0.0, 142.92857142857142, 136, 149, 144.0, 149.0, 149.0, 149.0, 0.08719916288803628, 0.06480328413847228, 0.04376989230903384], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 6, 0, 0.0, 230.16666666666669, 134, 421, 139.5, 421.0, 421.0, 421.0, 0.04045171077026799, 0.03006225771110737, 0.02030486263273218], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 14, 0, 0.0, 261.5714285714285, 138, 444, 148.5, 433.0, 444.0, 444.0, 0.08703761268262356, 0.0419645632576935, 0.04859438141125272], "isController": false}, {"data": ["deleteAccount", 13, 1, 7.6923076923076925, 507.1538461538461, 140, 754, 488.0, 698.8, 754.0, 754.0, 0.07542440733821465, 0.014130744583947365, 0.05133301761450005], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 6, 0, 0.0, 144.83333333333334, 142, 151, 144.0, 151.0, 151.0, 151.0, 0.03983005841741901, 0.03135061238714817, 0.014158341078066915], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1316.409090909091, 852, 4931, 930.0, 2418.7, 4574.899999999995, 4931.0, 0.09434892806751952, 0.048832941284946633, 0.04339682140605634], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 6, 0, 0.0, 514.1666666666667, 278, 841, 423.0, 841.0, 841.0, 841.0, 0.04033667679565439, 0.06251397077607766, 0.09071813150428915], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f315bf5d-485c-4824-83b9-702b75b25f85", 1, 0, 0.0, 2416.0, 2416, 2416, 2416.0, 2416.0, 2416.0, 2416.0, 0.4139072847682119, 0.07477817156456953, 0.28536967094370863], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/49a024ce-19bc-4591-ae0a-78e0c47e02f3", 3, 0, 0.0, 490.66666666666663, 245, 754, 473.0, 754.0, 754.0, 754.0, 0.01971699539279541, 0.01977476002773524, 0.012644036759051744], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/518be3ad-1b63-4c0a-9a6e-4bf79169d926", 3, 0, 0.0, 322.0, 238, 488, 240.0, 488.0, 488.0, 488.0, 0.02192261317549052, 0.026297145036355, 0.014058446600168074], "isController": false}, {"data": ["addBook", 55, 2, 3.6363636363636362, 1447.5090909090911, 726, 4435, 1154.0, 2153.8, 2646.3999999999987, 4435.0, 0.2594486480366813, 96.94178960011888, 0.9406026962611092], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=15c5f886-cc80-4d58-a9b7-59a47b05e3c7", 1, 0, 0.0, 435.0, 435, 435, 435.0, 435.0, 435.0, 435.0, 2.2988505747126435, 0.41531968390804597, 1.5849497126436782], "isController": false}, {"data": ["https://demoqa.com/books-0", 55, 0, 0.0, 253.90909090909093, 136, 596, 148.0, 579.0, 588.4, 596.0, 0.2500704744064236, 0.18584338967118008, 0.12088367659294892], "isController": false}, {"data": ["https://demoqa.com/books-3", 55, 0, 0.0, 885.4363636363638, 664, 1381, 820.0, 1190.2, 1360.4, 1381.0, 0.2494150084347621, 73.33629383752199, 0.12543821224990478], "isController": false}, {"data": ["https://demoqa.com/books-1", 55, 0, 0.0, 213.70909090909092, 135, 601, 144.0, 444.2, 544.8, 601.0, 0.2502821362262915, 0.4428820613691798, 0.1217192420319269], "isController": false}, {"data": ["https://demoqa.com/books-2", 55, 0, 0.0, 1150.0181818181823, 936, 1662, 1061.0, 1528.4, 1565.0, 1662.0, 0.24947723180063594, 224.48005170840872, 0.12522587611867858], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 14, 0, 0.0, 165.14285714285714, 141, 405, 147.5, 280.5, 405.0, 405.0, 0.09840236727980714, 0.07351348727446529, 0.03497896649399394], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 165, 2, 1.2121212121212122, 236.61818181818185, 135, 2754, 149.0, 355.20000000000005, 466.09999999999985, 2190.360000000003, 0.7165843680377314, 1.59001063069196, 0.34345240712632297], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 12, 0, 0.0, 204.58333333333331, 141, 444, 148.5, 440.7, 444.0, 444.0, 0.06274870711518049, 0.04859348119368957, 0.022305204482349312], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/71b6124c-3cff-4f92-88c1-b55f650fc8c2", 3, 0, 0.0, 440.3333333333333, 333, 508, 480.0, 508.0, 508.0, 508.0, 0.034814900777532784, 0.029023750290124172, 0.02232596176163398], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/32a27c39-d645-401b-9d07-b9f75c082f36", 1, 0, 0.0, 403.0, 403, 403, 403.0, 403.0, 403.0, 403.0, 2.4813895781637716, 0.7923968672456575, 1.480594758064516], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/186158a5-3b98-4a85-b641-670890ff850f", 3, 0, 0.0, 473.3333333333333, 248, 616, 556.0, 616.0, 616.0, 616.0, 0.0337674324369956, 0.027820758951183546, 0.02165424541044314], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f06cfb8f-049e-4f7a-933f-7e24ac508a5c", 1, 0, 0.0, 234.0, 234, 234, 234.0, 234.0, 234.0, 234.0, 4.273504273504274, 1.3646834935897436, 2.549913194444444], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 11, 0, 0.0, 149.63636363636363, 143, 183, 147.0, 176.40000000000003, 183.0, 183.0, 0.1843935965132847, 0.14963972529544883, 0.06554616126058167], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5b9c7a19-e0f3-4230-8931-19566d1f04b6", 1, 0, 0.0, 515.0, 515, 515, 515.0, 515.0, 515.0, 515.0, 1.941747572815534, 0.3508040048543689, 1.338743932038835], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 12, 0, 0.0, 405.25, 280, 846, 293.0, 766.5000000000002, 846.0, 846.0, 0.061557086503095805, 0.09540146121134087, 0.1384433302896774], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=49a024ce-19bc-4591-ae0a-78e0c47e02f3", 1, 0, 0.0, 1673.0, 1673, 1673, 1673.0, 1673.0, 1673.0, 1673.0, 0.5977286312014345, 0.10798808278541541, 0.41210587268380156], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 14, 0, 0.0, 561.6428571428571, 281, 1317, 564.0, 1231.0, 1317.0, 1317.0, 0.08695814207718157, 14.977254040447958, 0.19239246305831784], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 15, 0, 0.0, 166.40000000000003, 139, 411, 147.0, 269.4000000000001, 411.0, 411.0, 0.0788759649159708, 0.06539618575552658, 0.028037940653724], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 19, 0, 0.0, 147.57894736842107, 141, 161, 146.0, 153.0, 161.0, 161.0, 0.09685081915403358, 0.07519179807368818, 0.03442743962116038], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=22033288-7f20-498f-ac73-42e2e263d752", 1, 0, 0.0, 236.0, 236, 236, 236.0, 236.0, 236.0, 236.0, 4.237288135593221, 0.7655256885593221, 2.9214115466101696], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 14, 0, 0.0, 142.21428571428575, 133, 149, 143.0, 149.0, 149.0, 149.0, 0.09337192706318612, 0.0693906606397311, 0.04686833057663835], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 14, 0, 0.0, 179.85714285714286, 135, 419, 141.5, 418.0, 419.0, 419.0, 0.09337317255362289, 0.04501920819549674, 0.05213161782360474], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/490d5834-4ace-4584-92be-6146f17ddb19", 3, 0, 0.0, 363.0, 241, 470, 378.0, 470.0, 470.0, 470.0, 0.03793386862236834, 0.031623905449832464, 0.02432608111525574], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 14, 0, 0.0, 384.78571428571433, 134, 1432, 141.5, 1420.0, 1432.0, 1432.0, 0.09258708145679159, 11.92282133090623, 0.05329440542560297], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 14, 0, 0.0, 334.5, 133, 1380, 143.0, 1203.0, 1380.0, 1380.0, 0.0928221924601859, 3.920416779931842, 0.0535203852452495], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 4, 40.0, 0.31821797931583135], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 10.0, 0.07955449482895784], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 10.0, 0.07955449482895784], "isController": false}, {"data": ["401/Unauthorized", 4, 40.0, 0.31821797931583135], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1257, 10, "406/Not Acceptable", 4, "401/Unauthorized", 4, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 4, "406/Not Acceptable", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 165, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
